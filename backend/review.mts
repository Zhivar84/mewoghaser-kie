import type { FastifyInstance } from "fastify";
import type { DB, Tx } from "./db.mts";
import { lockOwner } from "./identity.mts";
import { pagination } from "./pages.mts";
import {
  missing,
  path,
  restriction,
  reviewPage,
  visibility,
} from "./validation.mts";

type Row = { id: string; created_at: Date; rank: number };
export async function setHidden(tx: Tx, id: string, hidden: boolean) {
  const [post] = await tx`SELECT story_id,parent_id FROM posts WHERE id=${id}`;
  if (!post) missing();
  if (post.story_id)
    await tx`SELECT 1 FROM posts WHERE id=${post.story_id} FOR UPDATE`;
  const [current] =
    await tx`SELECT hidden,moderated,child_count FROM posts WHERE id=${id} FOR UPDATE`;
  if (current.hidden === hidden) return;
  if (!hidden && !current.moderated) missing();
  await tx`UPDATE posts SET hidden=${hidden},moderated=${hidden} WHERE id=${id}`;
  await tx`INSERT INTO moderation_log(action,target) VALUES (${hidden ? "hide" : "restore"},${id})`;
  if (!post.story_id) return;
  const delta = hidden ? -1 : 1;
  if (post.parent_id) {
    const [parent] =
      await tx`UPDATE posts SET child_count=child_count+${delta} WHERE id=${post.parent_id} RETURNING hidden`;
    if (parent.hidden) return;
  }
  await tx`UPDATE posts SET child_count=child_count+${delta * (1 + current.child_count)} WHERE id=${post.story_id}`;
}

export function review(app: FastifyInstance, db: DB, secret: string) {
  for (const list of ["users", "blocked", "content", "hidden", "history"]) {
    app.get("/api/admin/" + list, async (req) => {
      const query = reviewPage.parse(req.query);
      const { after, finish } = pagination(secret, [list, query.q], query);
      const end = db`ORDER BY created_at DESC,id DESC LIMIT ${query.limit + 1}`;
      const older = after
        ? db`AND (created_at,id)<(${after.created_at},${after.id})`
        : db``;
      if (list === "history") {
        const rows = await db<
          (Row & { action: string; target: string })[]
        >`SELECT id,created_at,0 AS rank,action,target FROM moderation_log WHERE true ${older} ${end}`;
        return finish(rows, (r) => ({
          action: r.action,
          target: r.target.slice(0, 8),
          createdAt: r.created_at,
        }));
      }
      if (list === "users" || list === "blocked") {
        const users =
          list === "users"
            ? db`profiles p LEFT JOIN moderation_blocks b USING(owner_id)`
            : db`moderation_blocks b LEFT JOIN profiles p USING(owner_id)`;
        const rows = await db<
          (Row & { nickname: string | null; reason: string | null })[]
        >`SELECT *,0 AS rank FROM (
 SELECT owner_id AS id,p.nickname,b.reason,coalesce(b.created_at,'1970-01-01'::timestamptz) AS created_at
 FROM ${users} WHERE strpos(lower(coalesce(p.nickname,'')||' '||owner_id::text),lower(${query.q}))>0
 ) u WHERE true ${older} ${end}`;
        return finish(rows, (r) => ({
          id: r.id,
          nickname: r.nickname,
          reason: r.reason,
          blocked: !!r.reason,
          blockedAt: r.reason ? r.created_at : null,
        }));
      }
      const rows = await db<
        (Row & {
          title: string | null;
          body: string;
          hidden: boolean;
          blocked: boolean;
        })[]
      >`
 SELECT id,p.created_at,0 AS rank,title,body,hidden,EXISTS(SELECT 1 FROM moderation_blocks b WHERE b.owner_id=p.owner_id) AS blocked
 FROM posts p WHERE ${list === "hidden" ? db`moderated` : db`NOT hidden`} ${older}
 AND strpos(lower(coalesce(title,'')||' '||body),lower(${query.q}))>0 ${end}`;
      return finish(rows, (r) => ({
        id: r.id,
        targetId: r.id,
        title: r.title,
        body: r.body,
        targetType: r.title ? "story" : "comment",
        hidden: r.hidden,
        blocked: r.blocked,
        createdAt: r.created_at,
      }));
    });
  }
  app.put("/api/admin/content/:id", async (req) => {
    const { id } = path.parse(req.params);
    const { hidden } = visibility.parse(req.body);
    await db.begin((tx) => setHidden(tx, id, hidden));
    return { hidden };
  });
  for (const kind of ["users", "authors"]) {
    app.put("/api/admin/" + kind + "/:id", async (req) => {
      const { id } = path.parse(req.params);
      const input = restriction.parse(req.body);
      return db.begin(async (tx) => {
        let owner = id;
        if (kind === "authors") {
          const [post] =
            await tx`SELECT owner_id FROM posts WHERE id=${id} AND (NOT hidden OR moderated)`;
          if (!post) missing();
          owner = post.owner_id;
        }
        await lockOwner(tx, owner);
        if (kind === "authors") {
          const [valid] =
            await tx`SELECT 1 FROM posts WHERE id=${id} AND owner_id=${owner} AND (NOT hidden OR moderated)`;
          if (!valid) missing();
        } else {
          const [valid] =
            await tx`SELECT 1 FROM profiles WHERE owner_id=${owner} UNION ALL SELECT 1 FROM moderation_blocks WHERE owner_id=${owner}`;
          if (!valid) missing();
        }
        const changed = input.blocked
          ? await tx`INSERT INTO moderation_blocks(owner_id,reason) VALUES (${owner},${input.reason}) ON CONFLICT DO NOTHING`
          : await tx`DELETE FROM moderation_blocks WHERE owner_id=${owner}`;
        if (changed.count)
          await tx`INSERT INTO moderation_log(action,target) VALUES (${input.blocked ? "block" : "unblock"},${owner})`;
        return { blocked: input.blocked };
      });
    });
  }
}
