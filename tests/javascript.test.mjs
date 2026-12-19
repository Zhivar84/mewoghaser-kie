import test from "node:test";
import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";

test("web and API sources stay in JavaScript", async () => {
  const sources = await Promise.all(
    ["src", "backend", "public", "tests"].map((dir) =>
      readdir(new URL("../" + dir + "/", import.meta.url), { recursive: true }),
    ),
  );
  const root = await readdir(new URL("../", import.meta.url));
  assert.deepEqual(
    [...root, ...sources.flat()].filter(
      (name) =>
        /\.[cm]?tsx?$/i.test(name) ||
        /(^|\/)tsconfig(\.[^/]+)?\.json$/i.test(name),
    ),
    [],
  );
});
