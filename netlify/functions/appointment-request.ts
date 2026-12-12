import {
  CENTRAL_EMAIL,
  clinicByIdOrSlug,
  clinicRecipient,
} from "../../content/clinics";
import { validName, validContact } from "../../lib/contact";

function reply(status: number) {
  return Response.json(
    { ok: status === 200 },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}
export default async function handle(request: Request): Promise<Response> {
  if (request.method !== "POST") return reply(405);
  if (
    !/^application\/json(?:\s*;|$)/i.test(
      request.headers.get("content-type") || "",
    )
  )
    return reply(415);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return reply(403);
  if (Number(request.headers.get("content-length")) > 2048) return reply(413);
  try {
    const raw = await request.text();
    if (raw.length > 2048) return reply(413);
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data))
      return reply(400);
    const { kind, slug, name, method, contact, notice, website } = data;
    if (website) return reply(200);
    const allowed = ["kind", "name", "method", "contact", "notice", "website"];
    if (kind === "appointment") allowed.push("slug");
    else if (kind !== "general") return reply(400);
    if (
      Object.keys(data).some((k) => !allowed.includes(k)) ||
      notice !== true ||
      typeof name !== "string" ||
      !validName(name.trim()) ||
      typeof contact !== "string" ||
      !validContact(method, contact.trim())
    )
      return reply(400);
    const clinic =
      kind === "appointment" && typeof slug === "string"
        ? clinicByIdOrSlug(slug)
        : undefined;
    if (kind === "appointment" && !clinic) return reply(400);
    const key = process.env.RESEND_API_KEY;
    if (!key) return reply(503);
    const lines = [
      clinic
        ? "Sede richiesta: " + clinic.name + " (" + clinic.city + ")"
        : "Contatto professionale",
      "Referente: " + name.trim(),
      (method === "phone" ? "Telefono: " : "Email: ") + contact.trim(),
    ];
    try {
      const result = await fetch("https://api.resend.com/emails", {
        method: "POST",
        signal: AbortSignal.timeout(9000),
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from:
            process.env.APPOINTMENT_FROM_EMAIL?.trim() ||
            "iDenTiCo <no-reply@identicomed.com>",
          to: [clinic ? clinicRecipient(clinic) : CENTRAL_EMAIL],
          subject: "Richiesta di ricontatto",
          text: lines.join("\n"),
          ...(method === "email" ? { reply_to: contact.trim() } : {}),
        }),
      });
      return reply(result.ok ? 200 : 502);
    } catch {
      return reply(502);
    }
  } catch {
    return reply(400);
  }
}
