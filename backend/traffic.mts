import type { FastifyInstance } from "fastify";
import type { DB, Tx } from "./db.mts";
import { createHmac } from "node:crypto";
import { ApiError } from "./validation.mts";

export function traffic(app: FastifyInstance, db: DB, secret: string) {
  app.post("/api/visit", async (req, res) => {
    if (!req.established) return res.code(204).send();
    const [{ day }] =
      await db`SELECT (now() AT TIME ZONE 'Asia/Tehran')::date::text AS day`;
    const digest = createHmac("sha256", secret)
      .update("visit:" + day + ":" + req.owner)
      .digest("hex");
    await db`INSERT INTO daily_visits(day,visitor) VALUES (${day},${digest})
 ON CONFLICT(day,visitor) DO UPDATE SET views=daily_visits.views+1`;
    return res.code(204).send();
  });
  app.get("/api/admin/traffic", async () => {
    const items = await db`WITH days AS (
 SELECT (now() AT TIME ZONE 'Asia/Tehran')::date - n AS day FROM generate_series(0,29) n
 ), totals AS (
 SELECT day, sum(views)::int AS views, count(*)::int AS users FROM daily_visits
 WHERE day >= (SELECT min(day) FROM days) GROUP BY day
 )
 SELECT days.day::text AS day, days.day >= (SELECT (applied_at AT TIME ZONE 'Asia/Tehran')::date FROM migrations WHERE name='008_traffic.sql') AS available, coalesce(views,0) AS views,coalesce(users,0) AS users,
 coalesce(repeats,0) AS repeats,coalesce(bursts,0) AS bursts,coalesce(links,0) AS links
 FROM days LEFT JOIN totals USING(day) LEFT JOIN spam_totals USING(day) ORDER BY days.day`;
    return { items };
  });
}

export class SpamError extends ApiError {
  readonly kind: "repeats" | "bursts" | "links";
  constructor(kind: "repeats" | "bursts" | "links", message: string) {
    super(429, "SPAM_LIMIT", message);
    this.kind = kind;
  }
}
export async function recordSpam(db: DB, error: SpamError) {
  const column = db(error.kind);
  await db`INSERT INTO spam_totals(day,${column}) VALUES ((now() AT TIME ZONE 'Asia/Tehran')::date,1)
 ON CONFLICT(day) DO UPDATE SET ${column}=spam_totals.${column}+1`;
}

function canonical(text: string) {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[\p{Cf}\p{M}\s]+/gu, "");
}

// Called under the account lock, after checking the submission retry key.
export async function guardPost(
  tx: Tx,
  owner: string,
  body: string,
  title = "",
  editing?: string,
) {
  if (
    ((title + " " + body)
      .normalize("NFKC")
      .match(/https?:\/\/(?:www\.)?|www\./gi)?.length ?? 0) > 3
  )
    throw new SpamError("links", "تعداد لینک‌ها زیاده. حداکثر سه لینک بذار.");
  const rows =
    await tx`SELECT body,created_at>now()-interval '1 minute' AS recent
 FROM posts WHERE owner_id=${owner} AND created_at>now()-interval '5 minutes'
 ${editing ? tx`AND id<>${editing}` : tx``} ORDER BY created_at DESC LIMIT 50`;
  if (!editing && rows.filter((r) => r.recent).length >= 8)
    throw new SpamError("bursts", "تعداد ارسال‌ها زیاده. یک دقیقه صبر کن.");
  const key = canonical(body);
  if (rows.filter((r) => canonical(r.body) === key).length >= 2)
    throw new SpamError(
      "repeats",
      "این متن رو چند بار فرستادی. متن رو تغییر بده یا پنج دقیقه صبر کن.",
    );
}
