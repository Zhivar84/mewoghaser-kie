import { withOwner } from "./identity.mts";
import type { FastifyInstance } from "fastify";
import type { DB, Tx } from "./db.mts";
import {
  ApiError,
  report,
  resolution,
  page,
  path,
  missing,
} from "./validation.mts";
import { pagination } from "./pages.mts";
import { visibleTarget } from "./write.mts";

async function hide(tx: Tx, id: string) {
  const [post] = await tx`SELECT story_id,parent_id FROM posts WHERE id=${id}`;
  if (post.story_id)
    await tx`SELECT 1 FROM posts WHERE id=${post.story_id} FOR UPDATE`;
  const [changed] =
    await tx`UPDATE posts SET hidden=true WHERE id=${id} AND NOT hidden RETURNING child_count`;
  if (!changed || !post.story_id) return;
  if (post.parent_id) {
    const [parent] =
      await tx`UPDATE posts SET child_count=child_count-1 WHERE id=${post.parent_id} RETURNING hidden`;
    if (parent.hidden) return; // The thread was already subtracted.
  }
  await tx`UPDATE posts SET child_count=child_count-1-${changed.child_count} WHERE id=${post.story_id}`;
}

export function moderation(app: FastifyInstance, sql: DB, secret: string) {
  app.post("/api/reports", async (req, res) => {
    const { targetId, targetType, reason } = report.parse(req.body);
    const result = await withOwner(sql, req, async (tx) => {
      await visibleTarget(tx, targetId, targetType === "story");
      const [row] = await tx`INSERT INTO reports(post_id,reporter_id,reason)
        VALUES (${targetId},${req.owner},${reason})
        ON CONFLICT (post_id,reporter_id) DO UPDATE SET reason=reports.reason RETURNING id`;
      return row;
    });
    return res.code(202).send(result);
  });

  app.get("/api/admin/overview", async () => {
    const [stats] = await sql`SELECT
      (SELECT count(*)::int FROM profiles) AS profiles,
      (SELECT count(*)::int FROM reports WHERE decision IS NULL) AS pending,
      (SELECT count(*)::int FROM reports WHERE decision IS NOT NULL) AS reviewed,
      count(*)::int AS stories,
      coalesce(sum(child_count),0)::int AS comments,
      coalesce(sum(votes),0)::int AS votes
      FROM posts WHERE story_id IS NULL AND NOT hidden`;
    return stats;
  });
  app.get("/api/admin/reports", async (req) => {
    const q = page.parse(req.query);
    const { after, finish } = pagination(secret, ["reports"], q);
    const rows = await sql<
      {
        id: string;
        created_at: Date;
        rank: number;
        reason: string;
        post_id: string;
        story_id: string | null;
        title: string | null;
        body: string;
        hidden: boolean;
      }[]
    >`SELECT r.id,r.created_at,0 AS rank,r.reason,r.post_id,p.story_id,p.title,p.body,p.hidden
      FROM reports r JOIN posts p ON p.id=r.post_id WHERE r.decision IS NULL
      ${after ? sql`AND (r.created_at,r.id)>(${after.created_at},${after.id})` : sql``}
      ORDER BY r.created_at,r.id LIMIT ${q.limit + 1}`;
    return finish(rows, (row) => ({
      id: row.id,
      createdAt: row.created_at,
      reason: row.reason,
      targetId: row.post_id,
      targetType: row.story_id ? "comment" : "story",
      storyId: row.story_id ?? row.post_id,
      title: row.title,
      body: row.body,
      hidden: row.hidden,
    }));
  });
  app.put("/api/admin/reports/:id", async (req) => {
    const { id } = path.parse(req.params);
    const { decision } = resolution.parse(req.body);
    return sql.begin(async (tx) => {
      const [row] =
        await tx`SELECT post_id,decision FROM reports WHERE id=${id} FOR UPDATE`;
      if (!row) missing();
      if (row.decision && row.decision !== decision)
        throw new ApiError(
          409,
          "ALREADY_REVIEWED",
          "گزارش قبلاً بررسی شده است.",
        );
      if (!row.decision) {
        if (decision === "hide") await hide(tx, row.post_id);
        await tx`UPDATE reports SET decision=${decision},decided_at=now() WHERE id=${id}`;
      }
      return { id, decision };
    });
  });
}
