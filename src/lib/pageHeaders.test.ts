import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { pageHeaderFor } from "./pageHeaders";

test("exact routes get their own header, with the period filter on by default", () => {
  assert.deepEqual(pageHeaderFor("/money/cash-flow"), {
    period: true,
    title: "Cash Flow",
    subtitle: "Money that actually moved — not profit.",
  });
  assert.equal(pageHeaderFor("/dashboard/")?.title, "Summary");
});

test("a tab under a route shares its parent's header; a sibling page keeps its own", () => {
  assert.equal(pageHeaderFor("/insights/money")?.title, "Insights");
  assert.equal(pageHeaderFor("/insights")?.title, "Insights");
  assert.equal(pageHeaderFor("/insights/worth-having")?.title, "What's worth having");
});

test("unknown routes draw no header", () => {
  assert.equal(pageHeaderFor("/no-such-page"), null);
  assert.equal(pageHeaderFor("/"), null);
  assert.equal(pageHeaderFor(null), null);
});

/** A new page under (app) without an entry would render with no title at all. */
test("every business page has a header entry", () => {
  const root = join(process.cwd(), "src", "app", "(app)");
  const pages: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === "page.tsx") pages.push(relative(root, dir).split(sep).join("/"));
    }
  };
  walk(root);
  const routes = pages
    .filter((p) => !p.startsWith("[...missing]") && !p.startsWith("dev/"))
    .map((p) => "/" + p.replace(/\/?\[\[\.\.\.[^\]]+\]\]/, ""));
  assert.ok(routes.length > 20, `found only ${routes.length} pages`);
  const missing = routes.filter((route) => !pageHeaderFor(route));
  assert.deepEqual(missing, []);
});
