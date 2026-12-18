import { buildApp } from "./app.mts";
import { connect } from "./db.mts";

const db = connect();
const app = await buildApp(db);
const cleanup = setInterval(() => {
  db`DELETE FROM rate_limits WHERE bucket IN
    (SELECT bucket FROM rate_limits WHERE expires_at<now() LIMIT 10000) AND expires_at<now()`.catch(
    () => app.log.error("Rate limit cleanup failed"),
  );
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
