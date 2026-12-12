// Run in a separate Node process. Never send test messages over the network.
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");
require.extensions[".ts"] = (mod, filename) => {
  const { outputText } = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  mod._compile(outputText, filename);
};
const handler = require("../netlify/functions/appointment-request.ts").default;
const { clinics, CENTRAL_EMAIL } = require("../content/clinics.ts");
const posts = [];
process.env.RESEND_API_KEY = "local-test";
process.env.APPOINTMENT_BCC_EMAIL = "should-never-send@example.com";
global.fetch = async (url, options) => {
  assert.equal(url, "https://api.resend.com/emails");
  posts.push(JSON.parse(options.body));
  return new Response("ok");
};
const ask = (data, origin = "https://www.identicomed.com") =>
  handler(
    new Request(
      "https://www.identicomed.com/.netlify/functions/appointment-request",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: origin },
        body: JSON.stringify(data),
      },
    ),
  );
async function run() {
  const base = {
    name: "Test",
    kind: "appointment",
    method: "phone",
    contact: "+39 0000000000",
    notice: true,
    slug: clinics[0].bookingSlug,
  };
  assert.equal(clinics.length, 15);
  for (const clinic of clinics) {
    const r = await ask({ ...base, slug: clinic.bookingSlug });
    assert.equal(r.status, 200);
    const last = posts.at(-1);
    assert.deepEqual(last.to, [clinic.email || CENTRAL_EMAIL]);
    assert(!last.subject.includes(base.name) && !last.bcc && !last.reply_to);
  }
  const general = {
    kind: "general",
    name: "Test",
    method: "email",
    contact: "test@example.com",
    notice: true,
  };
  assert.equal((await ask(general)).status, 200);
  assert.equal(posts.at(-1).reply_to, general.contact);
  assert.deepEqual(posts.at(-1).to, [CENTRAL_EMAIL]);
  for (const change of [
    { name: "" },
    { name: "A\nB" },
    { slug: "none" },
    { contact: "X" },
    { kind: "general" },
    { notice: false },
    { notice: 1 },
    { contact: "a@b.c", method: "phone" },
    { method: "email" },
    { reason: "extra" },
    { hasXrays: true },
    { email: "test@example.com" },
    { bcc: "test@example.com" },
    { kind: "unknown" },
    { age: 9 },
    { fields: [] },
  ]) {
    assert.equal((await ask({ ...base, ...change })).status, 400);
  }
  assert.equal((await ask(base, "https://example.com")).status, 403);
  assert.equal((await ask({ ...base, website: "filled" })).status, 200);
  assert.equal(posts.length, 16);
  global.fetch = async () => new Response("private failure", { status: 400 });
  const fail = await ask(base);
  assert.equal(fail.status, 502);
  assert.deepEqual(await fail.json(), { ok: false });
  delete process.env.RESEND_API_KEY;
  assert.equal((await ask(base)).status, 503);
  console.log(
    "15 practices, fallback, colleague, validation and provider errors OK",
  );
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
