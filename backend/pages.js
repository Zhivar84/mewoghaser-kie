import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { invalid } from "./validation.js";
const position = z.tuple([z.int(), z.iso.datetime(), z.uuid()]);
export function pagination(secret, scope, query) {
  const sign = (value) =>
    createHmac("sha256", secret)
      .update(JSON.stringify(["cursor", ...scope, value]))
      .digest("base64url");
  let after;
  if (query.cursor) {
    const [data, mac, ...extra] = query.cursor.split(".");
    const expected = Buffer.from(sign(data));
    if (
      extra.length ||
      !mac ||
      Buffer.byteLength(mac) !== expected.length ||
      !timingSafeEqual(Buffer.from(mac), expected)
    )
      invalid();
    const [rank, time, id] = position.parse(
      JSON.parse(Buffer.from(data, "base64url").toString()),
    );
    after = { rank, created_at: new Date(time), id };
  }
  function finish(rows, project) {
    const items = rows.slice(0, query.limit).map(project);
    let nextCursor = null;
    if (rows.length > query.limit) {
      const row = rows[query.limit - 1];
      const data = Buffer.from(
        JSON.stringify([row.rank, row.created_at, row.id]),
      ).toString("base64url");
      nextCursor = data + "." + sign(data);
    }
    return { items, nextCursor };
  }
  return { after, finish };
}
