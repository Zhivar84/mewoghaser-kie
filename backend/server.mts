import { cleanupExpired } from "./cleanup.mts";
import { buildApp } from "./app.mts";
import { connect } from "./db.mts";

const db = connect();
const app = await buildApp(db);
const cleanup = setInterval(() => {
  cleanupExpired(db).catch(() => app.log.error("Expired data cleanup failed"));
}, 60000);
cleanup.unref();
app.addHook("onClose", async () => {
  clearInterval(cleanup);
  await db.end({ timeout: 5 });
});
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => app.close());
await app.listen({
  port: Number(process.env.API_PORT ?? 3100),
  host: process.env.API_HOST ?? "127.0.0.1",
});
