import Fastify from "fastify";
import files from "@fastify/static";
import proxy from "@fastify/http-proxy";
import { fileURLToPath } from "node:url";

const server = Fastify({ bodyLimit: 65536 });
server.addHook("onRequest", async (req, res) => {
  res.header("X-Content-Type-Options", "nosniff");
  if (req.url.startsWith("/api/admin")) return res.code(404).send();
});
if (process.env.API_ORIGIN && process.env.EDGE_API !== "1") {
  await server.register(proxy, {
    upstream: process.env.API_ORIGIN,
    prefix: "/api",
    rewritePrefix: "/api",
    replyOptions: {
      rewriteRequestHeaders(_req, headers) {
        const clean = { ...headers };
        delete clean.authorization;
        return clean;
      },
    },
  });
}
await server.register(files, {
  root: fileURLToPath(new URL("./dist", import.meta.url)),
  setHeaders(res, path) {
    res.setHeader(
      "Cache-Control",
      path.includes("/assets/")
        ? "public, max-age=31536000, immutable"
        : "no-cache",
    );
  },
});
server.setNotFoundHandler((req, res) => {
  const path = req.url.split("?")[0];
  const known = /^\/(?:cat|support|submit|trending|stories\/[^/]+)\/?$/.test(
    path,
  );
  if (["GET", "HEAD"].includes(req.method) && known)
    return res.sendFile("index.html");
  if (!path.startsWith("/api/") && req.headers.accept?.includes("text/html"))
    return res.code(404).sendFile("index.html");
  return res
    .code(404)
    .send({ error: { code: "NOT_FOUND", message: "مسیر پیدا نشد." } });
});
const address = await server.listen({
  host: process.env.WEB_HOST ?? "127.0.0.1",
  port: Number(process.env.PORT ?? 3000),
});
console.log("Web:", address);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => server.close());
