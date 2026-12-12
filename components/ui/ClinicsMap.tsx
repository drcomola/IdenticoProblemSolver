"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import type { ClinicPoint } from "@/content/clinics";

/**
 * Combined overview map with all clinic pins. Uses Leaflet + OpenStreetMap tiles
 * — no API key required. Leaflet is loaded inside an effect (client only), so it
 * never runs during SSR. Markers are custom on-brand pins; popups link out to the
 * clinic's exact location on Google Maps.
 */
export function ClinicsMap({
  spanish,
  ...props
}: {
  points: ClinicPoint[];
  linkLabel: string;
  spanish: boolean;
}) {
  const [active, setActive] = useState(false);
  return (
    <div className="mb-8">
      <p>
        {spanish
          ? "Al abrir el mapa, OpenStreetMap recibe tu IP y la zona consultada. Puedes elegir una clínica en la lista sin abrirlo."
          : "Loading the map sends your IP and the map area to OpenStreetMap. You can use the list instead."}{" "}
        <a
          className="underline"
          href={spanish ? "/es/legal/cookie" : "/en/legal/cookie"}
        >
          Cookies
        </a>
      </p>
      <button
        type="button"
        className="my-3 rounded-xl bg-teal-deep p-3 text-white"
        aria-expanded={active}
        onClick={() => setActive(!active)}
      >
        {active
          ? spanish
            ? "Cerrar mapa"
            : "Close map"
          : spanish
            ? "Cargar mapa"
            : "Load map"}
      </button>
      {active && <MapTiles {...props} />}
    </div>
  );
}
function MapTiles({
  points,
  linkLabel,
}: {
  points: ClinicPoint[];
  linkLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    let map: import("leaflet").Map | undefined;
    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelled || !ref.current) return;

      map = L.map(ref.current, {
        scrollWheelZoom: false,
        attributionControl: true,
      }).setView([45.5, 10.6], 6);

      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);

      const icon = L.divIcon({
        className: "",
        html: `<span style="display:block;width:18px;height:18px;border-radius:9999px;background:#0F4C5C;border:2.5px solid #fff;box-shadow:0 2px 6px rgba(15,76,92,.5)"></span>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
        popupAnchor: [0, -10],
      });

      const markers = points.map((p) => {
        const m = L.marker([p.lat, p.lng], {
          icon,
          title: p.name + " · " + p.city,
        }).addTo(map!);
        m.bindPopup(
          `<div style="font-family:Inter,system-ui,sans-serif;min-width:160px">
             <strong style="color:#0F4C5C">${p.name}</strong><br/>
             <span style="color:#475569">${p.city}</span><br/>
             <a href="${p.mapsUrl}" target="_blank" rel="noopener noreferrer" style="color:#1F7F93;font-weight:600">${linkLabel} →</a>
           </div>`,
        );
        return m;
      });

      if (markers.length) {
        map.fitBounds(L.featureGroup(markers).getBounds().pad(0.2));
      }
    })();

    return () => {
      cancelled = true;
      if (map) map.remove();
    };
  }, [points, linkLabel]);

  return (
    <div
      ref={ref}
      className="h-[460px] w-full rounded-2xl border border-titanium/60"
      role="region"
      aria-label="OpenStreetMap"
    />
  );
}
