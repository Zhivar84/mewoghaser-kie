import test from "node:test";
import assert from "node:assert/strict";
import { linkPath, routePath } from "../src/lib/routes.js";

for (const base of ["/", "/mewoghaser-kie/"]) {
  test("navigation round-trips with base " + base, () => {
    for (const route of [
      "/",
      "/cat",
      "/submit",
      "/stories/sample-1",
      "/trending",
      "/support",
    ]) {
      const href = linkPath(route, base);
      assert.equal(href, base + (route === "/" ? "" : route.slice(1) + "/"));
      assert.equal(linkPath(route + "/", base), href);
      assert.equal(routePath(href, base), route);
      assert.equal(routePath(href.slice(0, -1) || "/", base), route);
    }
  });
  test(
    "discussion links retain their query and anchor with base " + base,
    () => {
      assert.equal(
        linkPath("/stories/sample-1?view=all#discussion", base),
        base + "stories/sample-1/?view=all#discussion",
      );
      assert.equal(linkPath("/#local-123", base), base + "#local-123");
    },
  );
}
