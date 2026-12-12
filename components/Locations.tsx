"use client";
import Link from "next/link";
import type { LocationInfo } from "@/lib/locations";
import { ClinicLogo, bookingPath } from "./ClinicLogo";
import { useState } from "react";
import { ArrowUpRight, MapPin, Search, Phone } from "lucide-react";
export function Locations({ locations }: { locations: LocationInfo[] }) {
  const [query, setQuery] = useState("");
  const found = locations.filter((c) =>
    (c.city + " " + c.name).toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <section className="section wrap locations">
      <div>
        <p className="kicker">Dove ricevo</p>
        <h2>
          Scegli lo studio
          <br />
          <em>più vicino a te.</em>
        </h2>
        <p>
          Seleziona la sede per richiedere la prima visita. Sarà lo studio a
          confermare giorno e orario.
        </p>
        <label className="search">
          <Search size={20} />
          <input
            aria-label="Cerca per città o studio"
            placeholder="Cerca per città o studio"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <small aria-live="polite">
          {found.length === 1
            ? "1 sede trovata"
            : found.length + " sedi trovate"}
        </small>
      </div>
      <div
        className="directory"
        key={query}
        role="region"
        aria-label="Elenco studi"
        tabIndex={0}
      >
        {found.map((c) => (
          <article key={c.slug}>
            <ClinicLogo clinic={c} />
            <div>
              <h3>{c.city}</h3>
              <p>{c.name}</p>
              <a target="_blank" rel="noopener" href={c.maps}>
                <MapPin />
                {c.address || "Indicazioni stradali"}
              </a>
              {c.tel && (
                <a href={"tel:" + c.tel}>
                  <Phone />
                  {c.phone}
                </a>
              )}
            </div>
            <a
              className="textLink"
              aria-label={"Prenota presso " + c.name}
              href={bookingPath(c.slug)}
            >
              Prenota <ArrowUpRight />
            </a>
          </article>
        ))}
        {!found.length && (
          <p>
            Nessuno studio corrisponde alla ricerca.{" "}
            <button onClick={() => setQuery("")}>Mostra tutte le sedi</button>
          </p>
        )}
      </div>
      <Link prefetch={false} className="button primary" href="/it/pazienti/studi">
        <MapPin />
        Mappa e prenotazioni
        <ArrowUpRight />
      </Link>
    </section>
  );
}
