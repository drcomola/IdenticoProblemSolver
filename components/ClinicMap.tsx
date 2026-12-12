"use client";
import { useEffect, useRef, useState } from "react";
import type * as Leaflet from "leaflet";
import type { LocationInfo } from "@/lib/locations";
type Props = {
  points: LocationInfo[];
  selected?: LocationInfo;
  choose: (place: LocationInfo) => void;
};
export default function ClinicMap({ points, selected, choose }: Props) {
  const node = useRef<HTMLDivElement>(null);
  const [api, setApi] = useState<{ map: Leaflet.Map; L: typeof Leaflet }>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true,
      map: Leaflet.Map | undefined,
      observer: ResizeObserver | undefined;
    import("leaflet")
      .then((L) => {
        if (!active || !node.current) return;
        map = L.map(node.current, {
          scrollWheelZoom: false,
          zoomSnap: 0.25,
          zoomControl: false,
        }).setView([45.5, 10.6], 6);
        L.control.zoom({ position: "topright" }).addTo(map);
        const layer = L.tileLayer(
          "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
          {
            maxZoom: 18,
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          },
        );
        let loaded = 0;
        layer.on("tileload", () => {
          loaded++;
          if (active) setFailed(false);
        });
        layer.on("load", () => {
          if (active) setFailed(!loaded);
        });
        layer.addTo(map);
        observer = new ResizeObserver(() => map?.invalidateSize());
        observer.observe(node.current);
        setApi({ map, L });
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
      observer?.disconnect();
      map?.remove();
    };
  }, []);
  useEffect(() => {
    if (!api) return;
    const { map, L } = api;
    const layer = L.layerGroup().addTo(map);
    const coords: Leaflet.LatLngTuple[] = points.map((p) => [p.lat, p.lng]);
    function renderMarkers() {
      layer.clearLayers();
      // Group nearby pins in screen space, recalculate after each zoom.
      const groups: { center: Leaflet.Point; members: number[] }[] = [];
      coords.forEach((coord, i) => {
        const center = map.latLngToLayerPoint(coord);
        const group = groups.find((g) => g.center.distanceTo(center) < 39);
        if (group) group.members.push(i);
        else groups.push({ center, members: [i] });
      });
      for (const { members } of groups) {
        const i = members[0],
          place = points[i],
          grouped = members.length > 1;
        const focus = place.slug === selected?.slug;
        const icon = L.divIcon({
          className: grouped
            ? "mapCluster"
            : "mapMarker" + (focus ? " chosen" : ""),
          html:
            "<span>" + (grouped ? members.length + " sedi" : i + 1) + "</span>",
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });
        const label = grouped
          ? "Ingrandisci · " + members.map((n) => points[n].city).join(", ")
          : place.city + " · " + place.name;
        const bounds = L.latLngBounds(members.map((n) => coords[n]));
        const marker = L.marker(bounds.getCenter(), {
          icon,
          title: label,
          zIndexOffset: focus ? 1000 : 0,
        }).addTo(layer);
        marker.bindTooltip(label, { direction: "top", offset: [0, -15] });
        marker.on("click", () => {
          if (grouped)
            map.fitBounds(bounds, {
              padding: [45, 45],
              maxZoom: 16,
              animate: false,
            });
          else choose(place);
        });
      }
    }
    map.stop();
    if (selected)
      map.setView([selected.lat, selected.lng], 12, { animate: false });
    else if (coords.length)
      map.fitBounds(coords, { maxZoom: 12, padding: [40, 45], animate: false });
    renderMarkers();
    map.on("zoomend resize", renderMarkers);
    return () => {
      map.off("zoomend resize", renderMarkers);
      layer.remove();
    };
  }, [api, points, selected, choose]);
  return (
    <div className="mapFrame">
      <div
        ref={node}
        className="clinicMap"
        role="region"
        aria-label="Mappa delle sedi"
      />
      {failed && (
        <div className="mapMessage">
          Cartografia non disponibile. Seleziona una sede per le indicazioni su
          Google Maps.
        </div>
      )}
    </div>
  );
}
