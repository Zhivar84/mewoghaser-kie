import type { FastifyRequest } from "fastify";
import type { Tx } from "./db.mts";
import { createHash } from "node:crypto";
import { z } from "zod";
import { ApiError } from "./validation.mts";

// Called under the owner's transaction lock. Keep only a digest and a reference,
// so that deleting a story never leaves a second copy of its text.
export async function submitOnce(
  tx: Tx,
  req: FastifyRequest,
  normalized: unknown,
  create: () => Promise<string>,
) {
  const header = req.headers["idempotency-key"];
  if (header === undefined) return create();
  const key = z.uuid().parse(header);
  if (!req.established)
    throw new ApiError(
      428,
      "SESSION_REQUIRED",
      "ابتدا نشست را با دریافت پروفایل بسازید.",
    );
  const digest = createHash("sha256")
    .update(JSON.stringify([req.routeOptions.url, normalized]))
    .digest("hex");
  const [existing] = await tx`
    SELECT post_id,fingerprint FROM submissions WHERE owner_id=${req.owner} AND request_key=${key} AND expires_at>now()`;
  if (existing) {
    if (existing.fingerprint !== digest)
      throw new ApiError(
        409,
        "KEY_REUSED",
        "این کلید برای درخواست دیگری استفاده شده است.",
      );
    const [post] =
      await tx`SELECT id FROM posts WHERE id=${existing.post_id} AND NOT hidden`;
    if (!post) throw new ApiError(410, "REMOVED", "نوشته دیگر در دسترس نیست.");
    return existing.post_id as string;
  }
  const id = await create();
  await tx`INSERT INTO submissions (owner_id,request_key,fingerprint,post_id) VALUES (${req.owner},${key},${digest},${id})
    ON CONFLICT (owner_id,request_key) DO UPDATE SET fingerprint=excluded.fingerprint,post_id=excluded.post_id,expires_at=excluded.expires_at`;
  return id;
}
