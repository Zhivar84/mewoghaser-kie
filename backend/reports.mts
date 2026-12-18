import { z } from "zod";
import { resolution } from "./validation.mts";

const [, , action = "list", arg] = process.argv;
const origin = z.url().parse(process.env.APP_ORIGIN);
const token = z.string().min(32).parse(process.env.ADMIN_TOKEN);
const port = z.coerce
  .number()
  .int()
  .min(1)
  .max(65535)
  .default(3100)
  .parse(process.env.API_PORT);
const path = new URL("http://127.0.0.1:" + port + "/api/admin/reports");
const headers = {
  origin,
  authorization: "Bearer " + token,
  "content-type": "application/json",
};
let body;
if (action === "list") {
  if (arg) path.searchParams.set("cursor", arg);
} else {
  body = JSON.stringify(resolution.parse({ decision: action }));
  path.pathname += "/" + z.uuid().parse(arg);
}
const res = await fetch(path, {
  headers,
  method: body ? "PUT" : "GET",
  body,
  redirect: "error",
  signal: AbortSignal.timeout(10000),
});
console.log(JSON.stringify(await res.json(), null, 2));
if (!res.ok) process.exitCode = 1;
