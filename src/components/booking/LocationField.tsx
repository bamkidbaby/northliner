"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { Crosshair, Map as MapIcon } from "lucide-react";
import { inNigeria, parseMapInput, type MapInput } from "@/lib/map-input";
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
  fullLabel: string;
  lat: number;
  lng: number;
  placeId: string | null;
};

/**
 * A chosen position. The field shows a short address to the customer, while
 * `fullAddress` (with postcode, country and so on) is saved with the booking
 * for the team and the driver.
 */
export type LocationPoint = {
  lat: number;
  lng: number;
  placeId: string | null;
  fullAddress: string | null;
};

type LocationFieldProps = {
  /**
   * Form field name. The hidden fields are named `${name}_lat`, `${name}_lng`,
   * `${name}_place_id` and `${name}_full_address`.
   */
  name: string;
  /** Visible label ("field" variant) or accessible name ("compact" variant). */
  label: string;
  placeholder: string;
  defaultValue?: string;
  /** A pin to start with, e.g. one chosen on the home page. */
  defaultPoint?: LocationPoint;
  error?: string;
  inputClassName: string;
  /**
   * "field": label above, text links below (booking form).
   * "compact": no visible label, icon buttons beside the input (home bar).
   */
  variant?: "field" | "compact";
  /** Show the "Use my current location" button (pickup only). */
  allowCurrentLocation?: boolean;
  onInteract?: () => void;
};

const linkButton =
  "inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 underline-offset-4 transition-colors hover:text-black hover:underline disabled:opacity-60";
const iconButton =
  "grid size-8 shrink-0 place-items-center text-zinc-500 transition-colors hover:text-black disabled:opacity-60";

/** Short address plus full address for a position, or empty if none found. */
async function lookUpAddress(lat: number, lng: number) {
  try {
    const response = await fetch(`/api/places?lat=${lat}&lng=${lng}`);
    if (response.ok) {
      const first = (await response.json()).results?.[0];
      if (first?.label) {
        return {
          label: first.label as string,
          fullLabel: (first.fullLabel as string) || null,
          placeId: (first.placeId as string) ?? null,
        };
      }
    }
  } catch {
    // Callers fall back to the coordinates.
  }
  return null;
}

export function LocationField({
  name,
  label,
  placeholder,
  defaultValue,
  defaultPoint,
  error,
  inputClassName,
  variant = "field",
  allowCurrentLocation = false,
  onInteract,
}: LocationFieldProps) {
  const id = useId();
  const listId = `${id}-list`;
  const compact = variant === "compact";

  const [text, setText] = useState(defaultValue ?? "");
  const [point, setPoint] = useState<LocationPoint | null>(
    defaultPoint ?? null,
  );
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
      fullAddress: suggestion.fullLabel || null,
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

  function locateMe() {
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
        const found = await lookUpAddress(lat, lng);

        setSearching(false);
        setText(found?.label || `${lat.toFixed(5)}, ${lng.toFixed(5)}`);
        setPoint({
          lat,
          lng,
          placeId: found?.placeId ?? null,
          fullAddress: found?.fullLabel ?? null,
        });

        // Desktop browsers often locate by Wi-Fi or network only, which can be
        // hundreds of metres out. Say so and point to the map.
        if (coords.accuracy > 200) {
          setNote(
            `Location found, but your device is only accurate to about ${Math.round(
              coords.accuracy,
            )} m. Use the map to adjust the pin.`,
          );
        } else if (found) {
          setNote(
            "Location found. You can edit the address; if you change it, we’ll use your text instead of the exact pin.",
          );
        } else {
          setNote(
            "We couldn’t look up the street name, so your coordinates are shown. You can type an address instead.",
          );
        }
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

  /** A Google Maps link or coordinates pasted into the field. */
  async function applyPasted(parsed: MapInput) {
    onInteract?.();
    setNote("Reading your location…");

    let found: { lat: number; lng: number; name?: string } | null = null;
    if (parsed.kind === "point") {
      found = parsed;
    } else {
      try {
        const response = await fetch(
          `/api/places?link=${encodeURIComponent(parsed.url)}`,
        );
        const first = response.ok ? (await response.json()).results?.[0] : null;
        if (first) {
          found = {
            lat: first.lat,
            lng: first.lng,
            name: first.label || undefined,
          };
        }
      } catch {
        // Handled below.
      }
    }

    if (!found) {
      setNote(
        "We couldn’t read that link. Copy the full link from your browser’s address bar, or type the address.",
      );
      return;
    }
    if (!inNigeria(found.lat, found.lng)) {
      setNote(
        "That location is outside Nigeria. Check the link and try again.",
      );
      return;
    }

    const address = await lookUpAddress(found.lat, found.lng);
    const name = found.name;
    // Keep the place name from the link (for example a hotel) in front of the
    // street address, unless the address already contains it.
    const withName = (value: string) =>
      name && !value.toLowerCase().includes(name.toLowerCase())
        ? `${name}, ${value}`
        : value;

    setSearching(false);
    setText(
      address
        ? withName(address.label)
        : (name ?? `${found.lat.toFixed(5)}, ${found.lng.toFixed(5)}`),
    );
    setPoint({
      lat: found.lat,
      lng: found.lng,
      placeId: address?.placeId ?? null,
      fullAddress: address?.fullLabel
        ? withName(address.fullLabel)
        : (name ?? null),
    });
    setOpen(false);
    setNote(
      "Location pinned from your link. You can edit the address if you like.",
    );
  }

  function onPaste(event: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = event.clipboardData.getData("text");
    const parsed = parseMapInput(pasted);
    if (!parsed) return; // an ordinary address: paste as normal
    event.preventDefault();
    void applyPasted(parsed);
  }

  function confirmFromMap(picked: PickedPoint) {
    setSearching(false);
    setText(picked.address);
    setPoint({
      lat: picked.lat,
      lng: picked.lng,
      placeId: picked.placeId,
      fullAddress: picked.fullAddress,
    });
    setMapOpen(false);
    setNote("");
  }

  const currentButton = allowCurrentLocation && (
    <button
      type="button"
      onClick={locateMe}
      disabled={locating}
      aria-label="Use my current location"
      title="Use my current location"
      className={compact ? iconButton : linkButton}
    >
      <Crosshair
        size={compact ? 16 : 13}
        className={locating ? "animate-pulse" : undefined}
      />
      {!compact && (locating ? "Finding you…" : "Use my current location")}
    </button>
  );

  const mapButton = (
    <button
      type="button"
      onClick={() => {
        onInteract?.();
        setMapOpen(true);
      }}
      aria-label="Choose on map"
      title="Choose on map"
      className={`${compact ? iconButton : linkButton} ${
        compact && point ? "!text-emerald-600" : ""
      }`}
    >
      <MapIcon size={compact ? 16 : 13} />
      {!compact && "Choose on map"}
    </button>
  );

  return (
    <div className={compact ? "text-sm" : "text-sm font-medium"}>
      {!compact && <label htmlFor={id}>{label}</label>}

      <div
        className={
          compact ? "relative mt-2 flex items-center gap-1" : "relative"
        }
      >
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
          onPaste={onPaste}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          role="combobox"
          aria-label={compact ? label : undefined}
          aria-autocomplete="list"
          aria-expanded={shown.length > 0}
          aria-controls={listId}
          aria-activedescendant={
            active >= 0 ? `${listId}-${active}` : undefined
          }
          className={
            compact ? `${inputClassName} min-w-0 flex-1` : inputClassName
          }
          placeholder={placeholder}
        />
        {compact && (
          <div className="flex shrink-0 items-center">
            {currentButton}
            {mapButton}
          </div>
        )}
        {shown.length > 0 && (
          <ul
            id={listId}
            role="listbox"
            className={`absolute left-0 right-0 top-full z-30 mt-1 max-h-64 overflow-auto border border-zinc-300 bg-white shadow-lg ${
              compact ? "min-w-[16rem]" : ""
            }`}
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

      {!compact && (
        <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1">
          {currentButton}
          {mapButton}
          {point && (
            <span className="text-xs font-normal text-zinc-500">
              Location pinned
            </span>
          )}
        </div>
      )}

      {note && (
        <p
          role="status"
          className={`mt-1 font-normal text-zinc-600 ${
            compact ? "text-[11px] leading-4" : "text-xs"
          }`}
        >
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
      <input
        type="hidden"
        name={`${name}_full_address`}
        value={point?.fullAddress ?? ""}
      />

      {mapOpen &&
        // Rendered on <body> so no parent (hero, form) can clip or cover it.
        createPortal(
          <MapPicker
            apiKey={TILE_KEY}
            title={label}
            initial={point ? { lat: point.lat, lng: point.lng } : null}
            onCancel={() => setMapOpen(false)}
            onConfirm={confirmFromMap}
          />,
          document.body,
        )}
    </div>
  );
}
