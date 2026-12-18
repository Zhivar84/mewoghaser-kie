import { test } from "node:test";
import assert from "node:assert/strict";
import { advance, progress, dayKey } from "../src/lib/rewards.ts";
test("only distinct daily actions count and completion is awarded once", () => {
  const a = advance(progress(null, "1"), "vote");
  assert.equal(advance(a, "vote"), a);
  assert.equal(a.days, 0);
  const b = advance(advance(a, "comment"), "like");
  assert.equal(b.days, 1);
  assert.equal(progress(b, "1").today.length, 3);
});
test("local midnight resets tasks and keeps past achievements", () => {
  const a = dayKey(new Date(2026, 11, 31, 23, 59));
  const b = dayKey(new Date(2027, 0, 1, 0, 0));
  const next = progress(advance(advance(progress(null, a), "vote"), "save"), b);
  assert.equal(next.days, 1);
  assert.deepEqual(next.today, []);
  assert.deepEqual(next.earned, ["vote", "save"]);
  assert.equal(advance(advance(next, "vote"), "save").days, 2);
});
