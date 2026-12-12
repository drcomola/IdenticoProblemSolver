"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Locale } from "@/lib/i18n";
import { validContact, validName } from "@/lib/contact";
import "./contact.css";
const copy = {
  it: [
    "Nome del referente",
    "Come preferisci essere ricontattato?",
    "Telefono",
    "Email",
    "Per un minore inserisci i recapiti dell’adulto di riferimento. Evita dati sanitari o informazioni su altre persone.",
    "Destinatario",
    "Ho letto l’",
    "informativa privacy",
    "Invia richiesta",
    "Invio in corso…",
    "Richiesta inviata. Ti ricontatteremo al recapito indicato. L’invio non conferma un appuntamento.",
    "Invio non riuscito. Riprova o contatta direttamente lo studio.",
    "Indica il nome senza numeri o simboli.",
    "Controlla il recapito inserito.",
    "Scegli una sede",
    "Il Dr. Giorgio Comola gestisce il ricontatto per la sede indicata.",
    "Inserisci solo i tuoi recapiti professionali. Non inviare dati dei pazienti.",
  ],
  en: [
    "Contact name",
    "How should we contact you?",
    "Phone",
    "Email",
    "For a child, enter the adult’s contact details. Do not enter medical or third-party information.",
    "Recipient",
    "I have read the ",
    "privacy notice",
    "Request a call or email",
    "Sending…",
    "Request sent. We will contact you. This does not confirm an appointment.",
    "Unable to send. Try again or contact the practice directly.",
    "Enter a name without numbers or symbols.",
    "Check your contact details.",
    "Choose a practice",
    "Dr Giorgio Comola handles the request for this practice.",
    "Enter only your professional contact details. Do not send patient information.",
  ],
  es: [
    "Nombre de contacto",
    "¿Cómo prefieres que te contactemos?",
    "Teléfono",
    "Correo electrónico",
    "Para un menor, indica los datos de contacto del adulto responsable. No incluyas datos de salud o de terceros.",
    "Destinatario",
    "He leído la ",
    "información de privacidad",
    "Solicitar contacto",
    "Enviando…",
    "Solicitud enviada. Nos pondremos en contacto contigo. Esto no confirma una cita.",
    "No se pudo enviar. Inténtalo de nuevo o llama a la clínica.",
    "Indica el nombre sin números ni símbolos.",
    "Comprueba los datos de contacto.",
    "Elige una clínica",
    "El Dr. Giorgio Comola gestiona la solicitud para esta clínica.",
    "Indica solo tus datos de contacto profesionales. No envíes datos de pacientes.",
  ],
};
type Place = { slug: string; name: string; city: string; central: boolean };
export function AppointmentForm({
  locale,
  place,
  choices,
}: {
  locale: Locale;
  place?: Place;
  choices?: Place[];
}) {
  const [slug, setSlug] = useState("");
  const [method, setMethod] = useState("phone");
  const [status, setStatus] = useState<"idle" | "pending" | "sent" | "error">(
    "idle",
  );
  const locked = useRef(false);
  const result = useRef<HTMLParagraphElement>(null);
  const t = copy[locale];
  const selected = place ?? choices?.find((c) => c.slug === slug);
  useEffect(() => {
    if (choices) setSlug(new URL(location.href).searchParams.get("sede") ?? "");
  }, [choices]);
  useEffect(() => {
    if (status === "sent" || status === "error") result.current?.focus();
  }, [status]);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (locked.current || (choices && !selected)) return;
    const form = e.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get("name") ?? "").trim(),
      contact = String(fields.get("contact") ?? "").trim();
    const problem = !validName(name)
      ? "name"
      : !validContact(method, contact)
        ? "contact"
        : null;
    if (problem) {
      const input = form.elements.namedItem(problem) as HTMLInputElement;
      input.setCustomValidity(t[problem === "name" ? 12 : 13]);
      input.reportValidity();
      return;
    }
    locked.current = true;
    setStatus("pending");
    try {
      const response = await fetch("/.netlify/functions/appointment-request", {
        method: "POST",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: selected ? "appointment" : "general",
          slug: selected?.slug,
          name,
          method,
          contact,
          notice: fields.has("notice"),
          website: fields.get("website"),
        }),
      });
      if (!response.ok || (await response.json()).ok !== true) throw Error();
      form.reset();
      setStatus("sent");
    } catch {
      locked.current = false;
      setStatus("error");
    }
  }
  return (
    <div className="callback">
      {status !== "sent" && (
        <form
          method="post"
          action="/.netlify/functions/appointment-request"
          onSubmit={submit}
          aria-busy={status === "pending"}
        >
          <fieldset disabled={status === "pending"}>
            <legend>
              {
                {
                  it: "I tuoi recapiti",
                  en: "Your contact details",
                  es: "Tus datos de contacto",
                }[locale]
              }
            </legend>
            {choices && (
              <label>
                {t[14]}
                <select
                  required
                  value={selected?.slug ?? ""}
                  onChange={(e) => setSlug(e.target.value)}
                >
                  <option value="">—</option>
                  {choices.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.city} · {c.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <p>{choices || place ? t[4] : t[16]}</p>
            <label>
              {t[0]}
              <input
                name="name"
                required
                maxLength={80}
                autoComplete="given-name"
                onInput={(e) => e.currentTarget.setCustomValidity("")}
              />
            </label>
            <input
              hidden
              aria-hidden="true"
              tabIndex={-1}
              autoComplete="off"
              name="website"
            />
            <label>
              {t[1]}
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
              >
                <option value="phone">{t[2]}</option>
                <option value="email">{t[3]}</option>
              </select>
            </label>
            <label>
              {t[method === "phone" ? 2 : 3]}
              <input
                key={method}
                name="contact"
                autoComplete={method === "phone" ? "tel" : "email"}
                type={method === "phone" ? "tel" : "email"}
                required
                maxLength={method === "phone" ? 32 : 180}
                onInput={(e) => e.currentTarget.setCustomValidity("")}
              />
            </label>
            {(!choices || selected) && (
              <p>
                {selected?.central ? (
                  t[15]
                ) : (
                  <>
                    {t[5]} ·{" "}
                    <strong>
                      {selected ? selected.name : "Dr. Giorgio Comola"}
                    </strong>
                  </>
                )}
              </p>
            )}
            <label className="noticeRead">
              <input type="checkbox" required name="notice" />
              <span>
                {t[6]}
                <a
                  target="_blank"
                  rel="noreferrer"
                  href={"/" + locale + "/legal/privacy"}
                >
                  {t[7]}
                </a>
                .
              </span>
            </label>
            <button type="submit">{status === "pending" ? t[9] : t[8]}</button>
          </fieldset>
        </form>
      )}
      <p role="status" tabIndex={-1} ref={result}>
        {status === "sent" ? t[10] : status === "error" ? t[11] : ""}
      </p>
    </div>
  );
}
