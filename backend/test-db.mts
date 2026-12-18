import { randomUUID } from "node:crypto";
import { connect, migrate } from "./db.mts";

export async function testDatabase() {
  const url = process.env.TEST_DATABASE_URL;
  if (
    !url ||
    url === process.env.DATABASE_URL ||
    !new URL(url).pathname.endsWith("_test")
  )
    throw new Error("Provide a separate TEST_DATABASE_URL ending in _test");
  const schema = "test_" + randomUUID().replaceAll("-", "");
  const scoped = new URL(url);
  scoped.searchParams.set("search_path", schema);
  const db = connect(scoped.href);
  async function close() {
    try {
      await db`DROP SCHEMA ${db(schema)} CASCADE`;
    } finally {
      await db.end();
    }
  }
  await db`CREATE SCHEMA ${db(schema)}`;
  try {
    await migrate(db);
    return { db, close };
  } catch (error) {
    await close();
    throw error;
  }
}
