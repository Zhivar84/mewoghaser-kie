import Redis from "ioredis";
import { z } from "zod";

const count = z.int().nonnegative();
const chart = z.object({
  items: z
    .array(
      z.object({
        day: z.iso.date(),
        available: z.boolean(),
        users: count,
        views: count,
        repeats: count,
        bursts: count,
        links: count,
      }),
    )
    .length(30),
  generatedAt: z.iso.datetime(),
});

// Only the administrator's daily totals are shared. Feeds, sessions, search
// terms and moderation decisions always come from the primary database.
export function trafficCache(app, url, namespace) {
  if (!url) return (load) => load();
  const client = new Redis(url, {
    connectTimeout: 800,
    commandTimeout: 150,
    maxRetriesPerRequest: 0,
    enableOfflineQueue: false,
    autoResendUnfulfilledCommands: false,
    retryStrategy: (attempt) => Math.min(attempt * 1000, 30000),
  });
  const key = "mewo:" + namespace + ":traffic:v1";
  let warned = false;
  function unavailable() {
    if (!warned) app.log.warn("Traffic cache unavailable, using PostgreSQL");
    warned = true;
  }
  client.on("error", unavailable);
  client.on("ready", () => {
    warned = false;
  });
  app.addHook("onClose", async () => client.disconnect());

  async function read(load) {
    if (client.status !== "ready") return load();
    try {
      const value = await client.get(key);
      if (value) {
        const result = chart.parse(JSON.parse(value));
        const age = Date.now() - Date.parse(result.generatedAt);
        if (age >= 0 && age < 30000) return result;
      }
    } catch {
      unavailable();
    }
    const result = await load();
    try {
      await client.set(key, JSON.stringify(result), "EX", 30);
    } catch {
      unavailable();
    }
    return result;
  }

  let pending;
  return (load) => {
    pending ??= read(load).finally(() => {
      pending = undefined;
    });
    return pending;
  };
}
