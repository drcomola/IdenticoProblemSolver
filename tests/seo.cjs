const assert = require("node:assert/strict");
const base = "http://127.0.0.1:" + (process.env.TEST_PORT || 3046);
const host = "https://identicomed.com";
async function check() {
  const get = async (path) => {
    const r = await fetch(base + path, { redirect: "manual" });
    assert.equal(r.status, 200, path);
    assert(!/noindex/i.test(r.headers.get("x-robots-tag") || ""), path);
    return r.text();
  };
  const robots = await get("/robots.txt");
  assert(
    robots.includes("OAI-SearchBot") && robots.includes(host + "/sitemap.xml"),
  );
  const xml = await get("/sitemap.xml");
  const paths = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  const titles = new Map(),
    warnings = [];
  assert.equal(paths.length, new Set(paths).size);
  for (const path of [
    "/",
    "/ortodonzia",
    "/it/colleghi",
    "/it/pazienti/supporto-allineatori",
  ])
    assert(paths.includes(host + path));
  const queue = [...paths];
  async function scan() {
    while (queue.length) {
      const url = queue.shift();
      assert.equal(new URL(url).origin, host);
      const html = await get(new URL(url).pathname);
      const head = html.split("</head>")[0];
      const title = head.match(/<title>(.*?)<\/title>/)?.[1];
      const canonical = head.match(/rel="canonical" href="([^"]+)"/)?.[1];
      if (
        !title ||
        !head.includes('name="description"') ||
        !canonical ||
        new URL(canonical).href !== url ||
        head.includes("noindex") ||
        !html.includes("<h1")
      )
        warnings.push([url, canonical, title]);
      if (titles.has(title))
        warnings.push(["duplicate title", url, titles.get(title)]);
      titles.set(title, url);
      for (const m of html.matchAll(
        /<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs,
      ))
        JSON.parse(m[1]);
    }
  }
  await Promise.all([scan(), scan(), scan()]);
  console.log(
    paths.length,
    "URLs checked.",
    warnings.length,
    "warnings",
    warnings.slice(0, 7),
  );
  assert.equal(warnings.length, 0);
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
