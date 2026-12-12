"use client";
import Link from "next/link";
import { useCallback, useMemo, useState, useRef, useEffect } from "react";
import {
  ArrowUpRight,
  Search,
  MapPin,
  Phone,
  X,
  MapPinned,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { AppointmentForm } from "./booking/AppointmentForm";
import { ClinicLogo } from "./ClinicLogo";
import type { LocationInfo } from "@/lib/locations";
import ClinicMap from "./ClinicMap";
export function ClinicFinder({ locations }: { locations: LocationInfo[] }) {
  const [showMap, setShowMap] = useState(false);
  const toggleRequested = useRef(false);
  function toggleMap() {
    toggleRequested.current = true;
    setShowMap((v) => !v);
  }
  const params = useSearchParams(),
    [query, setQuery] = useState("");
  const match = locations.find((p) => p.slug === params.get("sede"));
  const area = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (toggleRequested.current) {
      toggleRequested.current = false;
      area.current
        ?.querySelector<HTMLButtonElement>(".mapOff,.mapGate button")
        ?.focus({ preventScroll: true });
    }
  }, [showMap]);
  const found = useMemo(
    () =>
      locations.filter((p) =>
        (p.city + " " + p.name + " " + (p.address ?? ""))
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      ),
    [locations, query],
  );
  const selected = match && found.includes(match) ? match : undefined;
  const choose = useCallback((place: LocationInfo) => {
    const url = new URL(location.href);
    url.searchParams.set("sede", place.slug);
    window.history.replaceState(null, "", url);
  }, []);
  function reset() {
    const url = new URL(location.href);
    url.searchParams.delete("sede");
    window.history.replaceState(null, "", url);
  }
  useEffect(() => {
    if (selected) {
      area.current?.scrollIntoView({ block: "start" });
      if (list.current?.contains(document.activeElement))
        area.current
          ?.querySelector<HTMLElement>(".placeHeading h2")
          ?.focus({ preventScroll: true });
    }
    const row = list.current?.querySelector<HTMLButtonElement>(
      '[aria-pressed="true"]',
    );
    if (list.current) list.current.scrollTop = row ? row.offsetTop : 0;
  }, [selected, query]);
  return (
    <section
      className={selected ? "locator selectedPlace" : "locator"}
      aria-label="Studi e prenotazioni"
    >
      <div className="placeList">
        <label className="findPlace">
          <Search size={20} />
          <input
            aria-label="Cerca per città o studio"
            type="search"
            placeholder="Città, indirizzo o studio"
            value={query}
            onChange={(e) => {
              if (match) reset();
              setQuery(e.target.value);
            }}
          />
        </label>
        <div className="placesCount" aria-live="polite">
          {found.length === 1
            ? "1 sede trovata"
            : found.length + " sedi trovate"}
          {query && (
            <button
              onClick={() => {
                setQuery("");
                reset();
              }}
            >
              Mostra tutte
            </button>
          )}
        </div>
        <div className="places" ref={list}>
          {found.map((p, i) => (
            <button
              key={p.slug}
              aria-pressed={selected === p}
              onClick={() => choose(p)}
            >
              <ClinicLogo clinic={p} />
              <span>
                <b>{p.city}</b>
                <span>{p.name}</span>
                <small>{p.address}</small>
              </span>
              <i>{i + 1}</i>
            </button>
          ))}
          {!found.length && (
            <p>Prova con un’altra città o con il nome dello studio.</p>
          )}
        </div>
      </div>
      <div className="placeView" ref={area}>
        {showMap ? (
          <>
            <ClinicMap points={found} selected={selected} choose={choose} />
            <button type="button" className="mapOff" onClick={toggleMap}>
              Chiudi mappa
            </button>
          </>
        ) : (
          <div className="mapGate">
            <MapPinned size={33} />
            <h2>Mappa degli studi</h2>
            <p>
              Se la carichi, OpenStreetMap riceverà il tuo indirizzo IP e i dati
              tecnici della zona visualizzata. Puoi scegliere lo studio anche
              dall’elenco.
            </p>
            <div>
              <button
                type="button"
                className="button primary"
                onClick={toggleMap}
              >
                Carica la mappa
              </button>
              <Link prefetch={false} href="/it/legal/cookie">
                Come funziona
              </Link>
            </div>
          </div>
        )}
        {selected ? (
          <div className="placeDetail">
            <button
              className="backMap"
              onClick={() => {
                list.current
                  ?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
                  ?.focus();
                reset();
              }}
              aria-label="Torna all’elenco delle sedi"
            >
              <X size={18} />
            </button>
            <div className="placeHeading">
              <ClinicLogo clinic={selected} />
              <div>
                <h2 tabIndex={-1}>{selected.city}</h2>
                <p>{selected.name}</p>
              </div>
            </div>
            <div className="placeContacts">
              <a href={selected.maps} target="_blank" rel="noopener noreferrer">
                <MapPin />
                {selected.address || "Google Maps"}
                <ArrowUpRight />
              </a>
              {selected.tel && (
                <a href={"tel:" + selected.tel}>
                  <Phone />
                  {selected.phone}
                </a>
              )}
            </div>
            <details className="bookHere" key={selected.slug}>
              <summary className="button primary">
                Richiedi un ricontatto
              </summary>
              <AppointmentForm locale="it" place={selected} />
            </details>
          </div>
        ) : (
          <div className="pickHint">
            <MapPinned />{" "}
            <div>
              <h2>Scegli una sede</h2>
              <p>
                Seleziona uno studio per trovare indirizzo, telefono e richiesta
                di visita.
              </p>
            </div>
          </div>
        )}
        {showMap && (
          <small className="mapNote">
            I segnaposto indicano la zona. Per il percorso esatto apri
            l’indirizzo su Google Maps.
          </small>
        )}
      </div>
    </section>
  );
}
