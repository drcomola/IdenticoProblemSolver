const { chromium } = require("playwright-core");
const { AxeBuilder } = require("@axe-core/playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const base = "http://127.0.0.1:" + (process.env.TEST_PORT || 3045);
async function run() {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
    args: ["--disable-webgl"],
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 1366, height: 840 },
      reducedMotion: "reduce",
    });
    const p = await context.newPage();
    const requests = [],
      problems = [],
      issues = [];
    let allowMap = false;
    p.setDefaultTimeout(7500);
    p.on("pageerror", (err) => problems.push(err.message));
    p.on("response", (r) => {
      if (r.status() >= 400 && r.url().startsWith(base))
        problems.push(r.status() + " " + r.url());
    });
    await context.route("**/*", async (r) => {
      const req = r.request();
      if (
        req.url() === base + "/.netlify/functions/appointment-request" &&
        req.method() === "POST"
      ) {
        if ((await req.allHeaders()).origin !== base)
          problems.push("Invalid submission origin");
        requests.push(req.postDataJSON());
        return r.fulfill({ json: { ok: true } });
      }
      if (!req.url().startsWith(base + "/") || req.method() === "POST") {
        if (allowMap && req.url().startsWith("https://tile.openstreetmap.org/"))
          return r.continue();
        problems.push(req.url().slice(0, 120));
        return r.abort();
      }
      return r.continue();
    });
    async function go(path) {
      assert.equal(
        (await p.goto(base + path, { waitUntil: "load" })).status(),
        200,
        path,
      );
      await p.waitForTimeout(380);
      assert.equal(await p.locator("main h1").count(), 1, path);
      assert(
        await p.evaluate(() => document.body.scrollWidth <= innerWidth + 1),
        path,
      );
    }
    async function axe(name) {
      const report = await new AxeBuilder({ page: p })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      for (const v of report.violations)
        issues.push([
          name,
          v.id,
          v.nodes.map((n) => [n.target.join(" "), n.failureSummary]),
        ]);
      if (process.env.AXE_OUTPUT)
        fs.writeFileSync(process.env.AXE_OUTPUT, JSON.stringify(issues));
      console.log(
        name,
        report.violations.map((v) => v.id + " " + v.nodes.length),
      );
    }
    await go("/");
    await axe("ingresso");
    assert(
      await p
        .locator("main.entry")
        .evaluate((el) => getComputedStyle(el).display === "flex"),
    );
    assert.deepEqual(
      await p
        .locator("main a.group")
        .evaluateAll((links) => links.map((a) => a.getAttribute("href"))),
      ["/ortodonzia", "/it/colleghi", "/it/pazienti/supporto-allineatori"],
    );
    await go("/ortodonzia");
    await p.keyboard.press("Tab");
    assert.equal(
      await p.evaluate(() => document.activeElement.className),
      "skipMain",
    );
    await p.keyboard.press("Enter");
    assert.equal(
      await p.evaluate(() => document.activeElement.id),
      "contenuto",
    );
    await axe("home");
    await p.locator("button.menu").click();
    const pages = await p
      .locator(".menuChoices a")
      .evaluateAll((nodes) => nodes.map((a) => a.getAttribute("href")));
    assert.equal(pages.length, 20);
    await axe("menu");
    await p.keyboard.press("Escape");
    assert(
      await p
        .locator("button.menu")
        .evaluate((n) => n === document.activeElement),
    );
    async function send(method, slug) {
      const form = p.locator(".callback form");
      await form.locator("[name=name]").fill("Prova");
      await form.locator("select").last().selectOption(method);
      await form
        .locator("[name=contact]")
        .fill(method === "phone" ? "+39 0000000000" : "test@example.com");
      await form.locator("button").click();
      assert(!(await form.evaluate((f) => f.checkValidity())));
      await form.locator("[name=notice]").check();
      await form.locator("button").click();
      await p.locator(".callback [role=status]:not(:empty)").waitFor();
      const data = requests.at(-1);
      assert.equal(data.slug, slug);
      assert.equal(data.method, method);
      assert.equal(data.kind, slug ? "appointment" : "general");
      assert.equal(Object.keys(data).length, slug ? 7 : 6);
    }
    await go("/it/pazienti/prenota?sede=calabrese-torino");
    assert.equal(await p.locator(".places button").count(), 15);
    assert.equal(await p.locator(".places .clinicMark img").count(), 13);
    await p.locator(".bookHere summary").click();
    await axe("booking");
    await send("phone", "calabrese-torino");
    await go("/it/colleghi/consulenza");
    await send("email");
    await go("/en/patients/book?sede=identico-pagani");
    await send("email", "identico-pagani");
    await go("/es/pacientes/reservar?sede=identico-pagani");
    await send("phone", "identico-pagani");
    assert.equal(requests.length, 4);
    await go("/it/pazienti/patient-expert-program");
    await axe("quiz");
    const inputs = p.locator(".resources input");
    for (const [i, v] of ["Test", "Prova", "12345678"].entries())
      await inputs.nth(i).fill(v);
    await p.locator(".resources button").last().click();
    await axe("quizQuestions");
    const answers = Array.from(
      fs
        .readFileSync(
          "components/patient-expert/PatientExpertProgram.tsx",
          "utf8",
        )
        .matchAll(/correct: "([ABCD])"/g),
      (m) => m[1],
    );
    assert.equal(answers.length, 25);
    for (const key of answers) {
      await p.locator(".resources button").nth("ABCD".indexOf(key)).click();
      await p.locator(".resources button").last().click();
    }
    await axe("certificate");
    const download = p.waitForEvent("download");
    await p.getByText("Scarica PDF", { exact: true }).click();
    assert((await download).suggestedFilename().endsWith(".pdf"));
    assert.equal(
      await p.evaluate(() =>
        localStorage.getItem("patient-expert-program-reports"),
      ),
      null,
    );
    console.log("Forms, recipient selection, quiz and PDF OK");
    for (const path of [
      "/it/legal/privacy",
      "/it/legal/cookie",
      "/it/legal/professionista",
      "/it/legal/accessibilita",
      "/it/pazienti/supporto-allineatori",
      "/it/pazienti/casi-clinici",
      "/en/patients/aligner-support",
      "/es/pacientes/soporte-alineadores",
      "/en/patients/clinics",
      "/es/pacientes/clinicas",
    ]) {
      await go(path);
      if (
        path.startsWith("/it") &&
        !path.includes("professionista") &&
        !path.includes("cookie")
      )
        await axe(path);
    }
    for (const width of [390, 320]) {
      await p.setViewportSize({ width, height: width === 320 ? 660 : 844 });
      for (const path of width === 320
        ? [
            "/",
            "/it/pazienti/prenota?sede=identico-pagani",
            "/it/legal/privacy",
          ]
        : ["/", "/ortodonzia", ...pages]) {
        await go(path);
        if (width === 390) await axe(path);
      }
    }
    const tracks = await p.request.get(base + "/videos/speaking-1.it.vtt");
    assert((await tracks.text()).startsWith("WEBVTT"));
    assert.equal((await context.cookies()).length, 0);
    console.log("All sections, mobile layout and storage OK");
    await go("/it/pazienti/studi");
    await p.locator(".places button").first().focus();
    await p.keyboard.press("Enter");
    await p.waitForSelector(".placeHeading h2:focus");
    allowMap = true;
    await p.locator(".mapGate button").click();
    await p.waitForSelector(".leaflet-tile-loaded");
    await axe("map");
    await p.locator(".mapOff").click();
    await p.waitForSelector(".mapGate button:focus");
    assert.equal(await p.locator(".clinicMap").count(), 0);
    assert.deepEqual(problems.slice(0, 10), []);
    assert.deepEqual(issues, []);
    assert.equal(requests.length, 4);
    console.log("Network, map and keyboard selection OK");
  } finally {
    await browser.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
