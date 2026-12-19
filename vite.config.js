import { defineConfig, loadEnv } from "vite";
import { fileURLToPath } from "node:url";
import { SAMPLE_STORIES } from "./src/components/sampleStories.js";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), [
    "API_ORIGIN",
    "EDGE_API",
    "PAGES_BASE_PATH",
  ]);
  const pages = mode === "pages";
  const connected = !pages && Boolean(env.API_ORIGIN || env.EDGE_API === "1");
  const prefix = env.PAGES_BASE_PATH ?? "/mewoghaser-kie/";
  if (pages && !/^\/(?:[\w.-]+\/)*$/.test(prefix))
    throw new Error("PAGES_BASE_PATH must start and end with /");
  return {
    base: pages ? prefix : "/",
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    define: {
      "import.meta.env.VITE_CONNECTED": JSON.stringify(connected ? "1" : "0"),
    },
    server: {
      fs: {
        deny: [
          ".env",
          ".env.*",
          "*.{crt,pem}",
          "**/.git/**",
          "**/backend/**",
          "**/deploy/**",
          "**/desktop/**",
        ],
      },
      proxy:
        connected && env.API_ORIGIN
          ? {
              "^/api/": {
                target: env.API_ORIGIN,
                bypass(req) {
                  if (/^\/api\/admin(?:[/?]|$)/.test(req.url)) return false;
                },
                configure(proxy) {
                  proxy.on("proxyReq", (req) =>
                    req.removeHeader("authorization"),
                  );
                },
              },
            }
          : undefined,
    },
    build: { outDir: pages ? "out" : "dist" },
    plugins: [
      {
        name: "pages-html",
        enforce: "post",
        generateBundle(_, bundle) {
          if (!pages) return;
          const entry = bundle["index.html"];
          if (!entry) throw new Error("Missing HTML entry");
          const routes = [
            "submit",
            "cat",
            "support",
            "trending",
            ...SAMPLE_STORIES.map((s) => "stories/" + s.id),
          ];
          for (const route of routes)
            this.emitFile({
              type: "asset",
              fileName: route + "/index.html",
              source: entry.source,
            });
          this.emitFile({ type: "asset", fileName: ".nojekyll", source: "" });
        },
      },
    ],
  };
});
