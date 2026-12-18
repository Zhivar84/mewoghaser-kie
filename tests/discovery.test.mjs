import test from "node:test";
import assert from "node:assert/strict";
import { searchable, remainingStories } from "../src/lib/discovery.ts";

test("search tolerates Persian and Arabic spelling, digits and half spaces", () => {
  assert.equal(searchable("مي‌كُنم ۲٣"), searchable("می کنم 23"));
});
test("shuffle skips votes and avoids consecutive repeats when possible", () => {
  const voted = new Set(["a"]);
  assert.deepEqual(remainingStories(["a", "b", "c"], voted, "b"), ["c"]);
  assert.deepEqual(remainingStories(["a", "b"], voted, "b"), ["b"]);
  assert.deepEqual(remainingStories(["a"], voted), []);
});

import { badges } from "../src/lib/discovery.ts";
test("story labels need participation and a close split", () => {
  assert.equal(badges([4, 4, 0], 0, 0).controversial, false);
  assert.equal(badges([11, 9, 0], 0, 0).controversial, true);
  assert.equal(badges([12, 8, 0], 0, 0).controversial, false);
  assert.equal(badges([79, 1, 0], 0, 0).popular, true);
  assert.equal(badges([0, 0, 0], 10, 9).popular, true);
  assert.equal(badges([0, 0, 0], 10, 10).popular, false);
});
