"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { inNigeria, parseMapInput } from "@/lib/map-input";

export type PickedPoint = {
  lat: number;
  lng: number;
  /** Short address shown to the customer. */
  address: string;
  /** Complete address (postcode, country) saved for the team and driver. */
  fullAddress: string | null;
  placeId: string | null;
};

type MapPickerProps = {
  /** Geoapify tile key (public, domain-restricted). Empty means use OpenStreetMap tiles. */
  apiKey: string;
  title: string;
  initial: { lat: number; lng: number } | null;
  onCancel: () => void;
  onConfirm: (point: PickedPoint) => void;
};

type SearchResult = {
  label: string;
  fullLabel: string;
  lat: number;
  lng: number;
  placeId: string | null;
};

const LAGOS: [number, number] = [6.5244, 3.3792];

const PIN = `<svg width="32" height="40" viewBox="0 0 32 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M16 0C7.2 0 0 7 0 15.7 0 27 16 40 16 40s16-13 16-24.3C32 7 24.8 0 16 0z" fill="#111"/><circle cx="16" cy="15.5" r="5.5" fill="#fff"/></svg>`;

const OSM_ATTRIBUTION =
  '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors';

const ATTRIBUTION =
  'Powered by <a href="https://www.geoapify.com/" target="_blank" rel="noopener noreferrer">Geoapify</a> | <a href="https://openmaptiles.org/" target="_blank" rel="noopener noreferrer">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a> contributors';

const keyOf = (lat: number, lng: number) =>
  `${lat.toFixed(6)},${lng.toFixed(6)}`;

export function MapPicker({
  apiKey,
  title,
  initial,
  onCancel,
  onConfirm,
}: MapPickerProps) {
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const dropRef = useRef<((latlng: L.LatLng) => void) | null>(null);
  const initialRef = useRef(initial);
  // Set when an address is already known for a point, so it isn't looked up again.
  const skipLookupFor = useRef<string | null>(null);

  const [point, setPoint] = useState<{ lat: number; lng: number } | null>(
    initial,
  );
  const [resolved, setResolved] = useState<{
    key: string;
    address: string;
    fullAddress: string | null;
    placeId: string | null;
  } | null>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchNote, setSearchNote] = useState("");
  const [searchBusy, setSearchBusy] = useState(false);

  const pointKey = point ? keyOf(point.lat, point.lng) : null;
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
    // Geoapify tiles when a key is set; OpenStreetMap's standard tiles
    // otherwise, so the map works with no setup.
    L.tileLayer(
      apiKey
        ? `https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}${
            L.Browser.retina ? "@2x" : ""
          }.png?apiKey=${apiKey}`
        : "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: apiKey ? 20 : 19,
        attribution: apiKey ? ATTRIBUTION : OSM_ATTRIBUTION,
      },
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

    mapRef.current = map;
    dropRef.current = drop;
    return () => {
      mapRef.current = null;
      dropRef.current = null;
      map.remove();
    };
  }, [apiKey]);

  // Look up the address for the pin, a moment after it stops moving.
  useEffect(() => {
    if (!point || !pointKey) return;
    if (skipLookupFor.current === pointKey) return;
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
          fullAddress: first?.fullLabel ?? null,
          placeId: first?.placeId ?? null,
        });
      } catch (error) {
        if ((error as Error).name === "AbortError") return;
        setResolved({
          key: pointKey,
          address: "",
          fullAddress: null,
          placeId: null,
        });
      }
    }, 450);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [pointKey, point]);

  /** Moves the pin and the view to a place found by search. */
  function moveTo(
    lat: number,
    lng: number,
    known?: {
      address: string;
      fullAddress: string | null;
      placeId: string | null;
    },
  ) {
    const key = keyOf(lat, lng);
    if (known) {
      skipLookupFor.current = key;
      setResolved({ key, ...known });
    }
    dropRef.current?.(L.latLng(lat, lng));
    mapRef.current?.setView([lat, lng], 17);
    setPoint({ lat, lng });
    setResults([]);
    setSearchNote("");
  }

  function pick(result: SearchResult) {
    setQuery(result.label);
    moveTo(result.lat, result.lng, {
      address: result.label,
      fullAddress: result.fullLabel || null,
      placeId: result.placeId,
    });
  }

  async function runSearch() {
    const text = query.trim();
    if (text.length < 3) {
      setSearchNote("Type at least 3 letters, or paste a Google Maps link.");
      return;
    }
    setSearchBusy(true);
    setSearchNote("");
    setResults([]);
    try {
      // A pasted Google Maps link or pair of coordinates.
      const parsed = parseMapInput(text);
      if (parsed) {
        let found: { lat: number; lng: number } | null = null;
        if (parsed.kind === "point") {
          found = parsed;
        } else {
          const response = await fetch(
            `/api/places?link=${encodeURIComponent(parsed.url)}`,
          );
          const first = response.ok
            ? (await response.json()).results?.[0]
            : null;
          if (first) found = { lat: first.lat, lng: first.lng };
        }
        if (!found) {
          setSearchNote(
            "We couldn’t read that link. Copy the full link from your browser’s address bar.",
          );
        } else if (!inNigeria(found.lat, found.lng)) {
          setSearchNote("That location is outside Nigeria.");
        } else {
          moveTo(found.lat, found.lng);
        }
        return;
      }

      const response = await fetch(
        `/api/places?q=${encodeURIComponent(text)}&submit=1`,
      );
      if (response.status === 429) {
        setSearchNote("Too many searches. Please wait a few minutes.");
        return;
      }
      if (!response.ok) {
        setSearchNote("Search isn’t available right now. Tap the map instead.");
        return;
      }
      const list = ((await response.json()).results ?? []) as SearchResult[];
      if (list.length === 0) {
        setSearchNote(
          "No match found. Try a nearby landmark or area, or tap the map.",
        );
      } else if (list.length === 1) {
        pick(list[0]);
      } else {
        setResults(list);
      }
    } catch {
      setSearchNote("Search isn’t available right now. Tap the map instead.");
    } finally {
      setSearchBusy(false);
    }
  }

  function confirm() {
    if (!point) return;
    onConfirm({
      lat: point.lat,
      lng: point.lng,
      address: current?.address || "Pinned location",
      fullAddress: current?.fullAddress ?? null,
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

        {/* Not a <form>: this renders inside the booking form's React tree,
            and a nested submit would send the booking. */}
        <div className="absolute inset-x-3 top-3 z-[1100] mx-auto max-w-xl">
          <div className="flex bg-white shadow-lg">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  void runSearch();
                }
              }}
              placeholder="Search a place, or paste a Google Maps link"
              aria-label="Search for a place"
              autoComplete="off"
              className="min-w-0 flex-1 px-4 py-3 text-sm outline-none"
            />
            <button
              type="button"
              onClick={() => void runSearch()}
              disabled={searchBusy}
              aria-label="Search"
              className="grid w-12 shrink-0 place-items-center bg-black text-white transition-colors hover:bg-zinc-700 disabled:opacity-60"
            >
              <Search size={17} />
            </button>
          </div>
          {searchNote && (
            <p
              role="status"
              className="mt-1 bg-white px-4 py-2 text-xs text-zinc-700 shadow-lg"
            >
              {searchNote}
            </p>
          )}
          {results.length > 1 && (
            <ul
              role="listbox"
              aria-label="Search results"
              className="mt-1 max-h-56 overflow-auto bg-white shadow-lg"
            >
              {results.map((result, index) => (
                <li key={`${result.placeId ?? result.label}-${index}`}>
                  <button
                    type="button"
                    onClick={() => pick(result)}
                    className="block w-full px-4 py-2.5 text-left text-sm hover:bg-zinc-50"
                  >
                    {result.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {!point && results.length === 0 && (
          <p className="pointer-events-none absolute inset-x-0 bottom-6 z-[1100] mx-auto w-fit max-w-[90%] bg-black/80 px-4 py-2 text-center text-xs text-white">
            Search above, or tap the map to drop a pin. You can drag it to
            adjust.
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
