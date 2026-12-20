"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useState } from "react";
import { Crosshair, MapPin } from "lucide-react";
import type { PickedPoint } from "./MapPicker";

// The map code (Leaflet) only downloads when someone opens the map.
const MapPicker = dynamic(
  () => import("./MapPicker").then((module) => module.MapPicker),
  {
    ssr: false,
    loading: () => (
      <div className="fixed inset-0 z-[70] grid place-items-center bg-white text-sm text-zinc-500">
        Loading map…
      </div>
    ),
  },
);

// Optional. With a key the map uses Geoapify tiles; without one it uses
// OpenStreetMap's standard tiles. The map works either way.
const TILE_KEY = process.env.NEXT_PUBLIC_GEOAPIFY_KEY ?? "";

type Suggestion = {
  label: string;
  lat: number;
  lng: number;
  placeId: string | null;
};
type Point = { lat: number; lng: number; placeId: string | null };

type LocationFieldProps = {
  name: "pickup" | "destination";
  label: string;
  placeholder: string;
  defaultValue?: string;
  error?: string;
  inputClassName: string;
  /** Show the "Use my current location" button (pickup only). */
  allowCurrentLocation?: boolean;
  onInteract?: () => void;
};

const linkButton =
  "inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 underline-offset-4 transition-colors hover:text-black hover:underline disabled:opacity-60";

export function LocationField({
  name,
  label,
  placeholder,
  defaultValue,
  error,
  inputClassName,
  allowCurrentLocation = false,
  onInteract,
}: LocationFieldProps) {
  const id = useId();
  const listId = `${id}-list`;

  const [text, setText] = useState(defaultValue ?? "");
  const [point, setPoint] = useState<Point | null>(null);
  const [searching, setSearching] = useState(false);
  // Turned off for the session if the server says search isn't set up.
  const [searchOk, setSearchOk] = useState(true);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [locating, setLocating] = useState(false);
  const [note, setNote] = useState("");
  const [mapOpen, setMapOpen] = useState(false);

  const query = text.trim();
  const shown =
    searchOk && searching && open && query.length >= 3 ? suggestions : [];

  // Address suggestions, once typing pauses.
  useEffect(() => {
    if (!searchOk || !searching || query.length < 3) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `/api/places?q=${encodeURIComponent(query)}`,
          { signal: controller.signal },
        );
        if (response.status === 503) {
          // Search isn't set up on the server: keep plain typing.
          setSearchOk(false);
          return;
        }
        if (!response.ok) {
          setSuggestions([]);
          return;
        }
        const data = await response.json();
        setSuggestions(data.results ?? []);
        setActive(-1);
      } catch {
        // Aborted by newer typing, or offline: nothing to show.
      }
    }, 350);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searching, searchOk]);

  function choose(suggestion: Suggestion) {
    setSearching(false);
    setText(suggestion.label);
    setPoint({
      lat: suggestion.lat,
      lng: suggestion.lng,
      placeId: suggestion.placeId,
    });
    setOpen(false);
    setNote("");
    onInteract?.();
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (shown.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, shown.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      choose(shown[active]);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  function useCurrentLocation() {
    onInteract?.();
    setNote("");
    if (!("geolocation" in navigator)) {
      setNote(
        "This device can’t share its location. Type the address instead.",
      );
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const lat = coords.latitude;
        const lng = coords.longitude;

        // Turn the position into a street address. The server route handles
        // this with or without a Geoapify key.
        let address = "";
        let placeId: string | null = null;
        try {
          const response = await fetch(`/api/places?lat=${lat}&lng=${lng}`);
          if (response.ok) {
            const first = (await response.json()).results?.[0];
            if (first?.label) {
              address = first.label;
              placeId = first.placeId ?? null;
            }
          }
        } catch {
          // Falls back to the coordinates below.
        }

        setSearching(false);
        setText(address || `${lat.toFixed(5)}, ${lng.toFixed(5)}`);
        setPoint({ lat, lng, placeId });
        setNote(
          address
            ? "Location found. You can edit the address; if you change it, we’ll use your text instead of the exact pin."
            : "We couldn’t look up the street name, so your coordinates are shown. You can type an address instead.",
        );
        setLocating(false);
      },
      (failure) => {
        setLocating(false);
        setNote(
          failure.code === failure.PERMISSION_DENIED
            ? "Location access is blocked. Allow it in your browser settings, or type the address."
            : "We couldn’t find your location. Type the address instead.",
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }

  function confirmFromMap(picked: PickedPoint) {
    setSearching(false);
    setText(picked.address);
    setPoint({ lat: picked.lat, lng: picked.lng, placeId: picked.placeId });
    setMapOpen(false);
    setNote("");
  }

  return (
    <div className="text-sm font-medium">
      <label htmlFor={id}>{label}</label>

      <div className="relative">
        <input
          id={id}
          name={name}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            // Typing a new address makes any earlier pin out of date.
            setPoint(null);
            setSearching(true);
            setOpen(true);
            setNote("");
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={shown.length > 0}
          aria-controls={listId}
          aria-activedescendant={
            active >= 0 ? `${listId}-${active}` : undefined
          }
          className={inputClassName}
          placeholder={placeholder}
        />
        {shown.length > 0 && (
          <ul
            id={listId}
            role="listbox"
            className="absolute left-0 right-0 top-full z-20 mt-1 max-h-64 overflow-auto border border-zinc-300 bg-white shadow-lg"
          >
            {shown.map((suggestion, index) => (
              <li
                key={`${suggestion.placeId ?? suggestion.label}-${index}`}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                // mousedown, so the input doesn't lose focus before the pick.
                onMouseDown={(event) => {
                  event.preventDefault();
                  choose(suggestion);
                }}
                className={`cursor-pointer px-3 py-2.5 text-sm font-normal ${
                  index === active ? "bg-zinc-100" : "hover:bg-zinc-50"
                }`}
              >
                {suggestion.label}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1">
        {allowCurrentLocation && (
          <button
            type="button"
            onClick={useCurrentLocation}
            disabled={locating}
            className={linkButton}
          >
            <Crosshair size={13} />
            {locating ? "Finding you…" : "Use my current location"}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            onInteract?.();
            setMapOpen(true);
          }}
          className={linkButton}
        >
          <MapPin size={13} />
          Choose on map
        </button>
        {point && (
          <span className="text-xs font-normal text-zinc-500">
            Location pinned
          </span>
        )}
      </div>

      {note && (
        <p role="status" className="mt-1 text-xs font-normal text-zinc-600">
          {note}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-1 text-xs text-red-700">
          {error}
        </p>
      )}

      <input
        type="hidden"
        name={`${name}_lat`}
        value={point ? point.lat.toFixed(6) : ""}
      />
      <input
        type="hidden"
        name={`${name}_lng`}
        value={point ? point.lng.toFixed(6) : ""}
      />
      <input
        type="hidden"
        name={`${name}_place_id`}
        value={point?.placeId ?? ""}
      />

      {mapOpen && (
        <MapPicker
          apiKey={TILE_KEY}
          title={label}
          initial={point ? { lat: point.lat, lng: point.lng } : null}
          onCancel={() => setMapOpen(false)}
          onConfirm={confirmFromMap}
        />
      )}
    </div>
  );
}
