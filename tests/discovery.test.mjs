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
