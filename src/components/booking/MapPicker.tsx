"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";

export type PickedPoint = {
  lat: number;
  lng: number;
  address: string;
  placeId: string | null;
};

type MapPickerProps = {
  /** Geoapify key for map tiles (the public, domain-restricted one). */
  apiKey: string;
  title: string;
  initial: { lat: number; lng: number } | null;
  onCancel: () => void;
  onConfirm: (point: PickedPoint) => void;
};

const LAGOS: [number, number] = [6.5244, 3.3792];

const PIN = `<svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M16 0C7.2 0 0 7 0 15.7 0 27 16 40 16 40s16-13 16-24.3C32 7 24.8 0 16 0z" fill="#111"/><circle cx="16" cy="15.5" r="5.5" fill="#fff"/></svg>`;

const ATTRIBUTION =
  'Powered by <a href="https://www.geoapify.com/" target="_blank" rel="noopener noreferrer">Geoapify</a> | <a href="https://openmaptiles.org/" target="_blank" rel="noopener noreferrer">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a> contributors';

export function MapPicker({
  apiKey,
  title,
  initial,
  onCancel,
  onConfirm,
}: MapPickerProps) {
  const mapEl = useRef<HTMLDivElement>(null);
  const initialRef = useRef(initial);
  const [point, setPoint] = useState<{ lat: number; lng: number } | null>(
    initial,
  );
  const [resolved, setResolved] = useState<{
    key: string;
    address: string;
    placeId: string | null;
  } | null>(null);

  const pointKey = point
    ? `${point.lat.toFixed(6)},${point.lng.toFixed(6)}`
    : null;
  const current = resolved && resolved.key === pointKey ? resolved : null;
  const resolving = Boolean(point) && !current;

  // Lock page scroll and let Escape close the map.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onCancel]);

  // Build the map once.
  useEffect(() => {
    const el = mapEl.current;
    if (!el) return;
    const start = initialRef.current;

    const map = L.map(el, {
      center: start ? [start.lat, start.lng] : LAGOS,
      zoom: start ? 16 : 12,
      zoomControl: false,
    });
    L.control.zoom({ position: "bottomright" }).addTo(map);
    L.tileLayer(
      `https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}${
        L.Browser.retina ? "@2x" : ""
      }.png?apiKey=${apiKey}`,
      { maxZoom: 20, attribution: ATTRIBUTION },
    ).addTo(map);

    const icon = L.divIcon({
      className: "",
      html: PIN,
      iconSize: [32, 40],
      iconAnchor: [16, 40],
    });
    let marker: L.Marker | null = null;

    const drop = (latlng: L.LatLng) => {
      if (marker) {
        marker.setLatLng(latlng);
        return;
      }
      const created = L.marker(latlng, { icon, draggable: true }).addTo(map);
      created.on("dragend", () => {
        const p = created.getLatLng();
        setPoint({ lat: p.lat, lng: p.lng });
      });
      marker = created;
    };

    if (start) drop(L.latLng(start.lat, start.lng));
    map.on("click", (event: L.LeafletMouseEvent) => {
      drop(event.latlng);
      setPoint({ lat: event.latlng.lat, lng: event.latlng.lng });
    });

    return () => {
      map.remove();
    };
  }, [apiKey]);

  // Look up the address for the pin, a moment after it stops moving.
  useEffect(() => {
    if (!point || !pointKey) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/places?lat=${point.lat}&lng=${point.lng}`,
          { signal: controller.signal },
        );
        const data = response.ok ? await response.json() : null;
        const first = data?.results?.[0];
        setResolved({
          key: pointKey,
          address: first?.label ?? "",
          placeId: first?.placeId ?? null,
        });
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
        setResolved({ key: pointKey, address: "", placeId: null });
      }
    }, 450);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [pointKey, point]);

  function confirm() {
    if (!point) return;
    onConfirm({
      lat: point.lat,
      lng: point.lng,
      address: current?.address || "Pinned location",
      placeId: current?.placeId ?? null,
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[70] flex flex-col bg-white text-[#111]"
    >
      <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
        <h2 className="text-base font-semibold">{title}</h2>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close map"
          className="grid size-9 place-items-center"
        >
          <X size={20} />
        </button>
      </div>

      <div className="relative isolate min-h-0 flex-1">
        <div ref={mapEl} className="absolute inset-0" />
        {!point && (
          <p className="pointer-events-none absolute inset-x-0 top-4 z-[1100] mx-auto w-fit bg-black/80 px-4 py-2 text-xs text-white">
            Tap the map to drop a pin. You can drag it to adjust.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-zinc-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="min-h-5 text-sm text-zinc-600" aria-live="polite">
          {!point
            ? "No location chosen yet."
            : resolving
              ? "Finding the address…"
              : current?.address || "Pinned location"}
        </p>
        <button
          type="button"
          onClick={confirm}
          disabled={!point || resolving}
          className="bg-black px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:opacity-50"
        >
          Use this location
        </button>
      </div>
    </div>
  );
}
