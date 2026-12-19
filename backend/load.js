import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { buildApp } from "./app.js";
import { testDatabase } from "./test-db.js";
// A bounded local smoke test. Never sends traffic to an external server.
const { db, close } = await testDatabase();
const origin = "http://localhost:3000";
const app = await buildApp(db, {
  NODE_ENV: "test",
  APP_ORIGIN: origin,
  SESSION_SECRET: randomUUID(),
  ADMIN_TOKEN: randomUUID(),
});
try {
  for (let start = 1; start <= 10000; start += 500)
    await db`INSERT INTO posts(owner_id,title,body,category)
    SELECT gen_random_uuid(),'نمونه ' || i,repeat('داستان آزمایشی ',30),'کراش' FROM generate_series(${start}::int,${start + 499}::int) AS i`;
  await db`ANALYZE posts`;
  await db`ANALYZE story_search`;
  const [{ id }] = await db`SELECT id FROM posts LIMIT 1`;
  const base = await app.listen({ host: "127.0.0.1", port: 0 });
  async function measure(name, count, operation) {
    const times = [];
    const start = performance.now();
    let next = 0;
    await Promise.all(
      Array.from({ length: 20 }, async () => {
        while (next < count) {
          const t = performance.now();
          await operation(next++);
          times.push(performance.now() - t);
        }
      }),
    );
    const elapsed = performance.now() - start;
    times.sort((a, b) => a - b);
    console.log({
      name,
      count,
      concurrency: 20,
      requestsPerSecond: Math.round((1000 * count) / elapsed),
      p95ms: Math.ceil(times[Math.ceil(count * 0.95) - 1]),
    });
  }
  await measure("feed", 400, async (i) => {
    const response = await fetch(
      base + "/api/stories?sort=" + (i % 2 ? "latest" : "trending"),
    );
    assert.equal(response.status, 200);
    assert.equal((await response.json()).items.length, 20);
  });
  await measure("Persian search", 60, async (i) => {
    const term = "نمونه " + (9200 + i);
    const response = await fetch(
      base + "/api/stories?q=" + encodeURIComponent(term),
    );
    assert.equal(response.status, 200);
    const { items } = await response.json();
    assert.equal(items.length, 1);
    assert.equal(items[0].title, term);
  });
  await measure("same story votes", 100, async () => {
    const response = await fetch(base + "/api/stories/" + id + "/vote", {
      method: "PUT",
      headers: { origin, "content-type": "application/json" },
      body: JSON.stringify({ choice: "BOTH" }),
    });
    assert.equal(response.status, 200);
    assert.equal((await response.json()).mine, "BOTH");
  });
  const result = await fetch(base + "/api/stories/" + id);
  assert.equal((await result.json()).poll.counts.BOTH, 100);
} finally {
  await app.close();
  await close();
}
