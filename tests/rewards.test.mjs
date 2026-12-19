import { test } from "node:test";
import assert from "node:assert/strict";
import { advance, progress, dayKey } from "../src/lib/rewards.js";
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
import { rank, threshold } from "../src/lib/rewards.js";
test("XP carries over, ignores repeated actions and unlocks each outfit at its threshold", () => {
  let state = progress(null, "1");
  assert.equal(rank(state).level, 1);
  state = advance(state, "vote");
  assert.equal(rank(advance(state, "vote")).xp, 10);
  state = advance(state, "story");
  assert.deepEqual(rank(state), { xp: 40, level: 3, start: 40, next: 70 });
  assert.equal(rank(progress(state, "2")).xp, 40);
  assert.deepEqual([2, 3, 4, 5].map(threshold), [10, 40, 70, 100]);
  assert.equal(rank({ ...state, days: 4 }).level, 5);
});
