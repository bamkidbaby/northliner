"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, MapPin, Users } from "lucide-react";
import { LocationField } from "@/components/booking/LocationField";

const locationInput =
  "w-full bg-transparent text-sm outline-none placeholder:text-zinc-400";

export function QuickBooking() {
  const [error, setError] = useState("");
  const router = useRouter();
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const missing = !data.get("from") || !data.get("to") || !data.get("date");
    setError(
      missing ? "Add your route and preferred date to check availability." : "",
    );
    if (missing) return;
    const params = new URLSearchParams();
    for (const key of ["from", "to", "date", "passengers"]) {
      params.set(key, String(data.get(key)).trim());
    }
    // Carry over any pinned point so the booking page opens with it set.
    for (const key of ["from", "to"]) {
      for (const suffix of ["lat", "lng", "place_id", "full_address"]) {
        const value = String(data.get(`${key}_${suffix}`) ?? "").trim();
        if (value) params.set(`${key}_${suffix}`, value);
      }
    }
    router.push(`/booking?${params}`);
  }
  return (
    <form
      onSubmit={submit}
      className="relative mt-10 w-full bg-white p-3 text-[#111] shadow-2xl shadow-black/20 lg:mt-14 lg:flex lg:items-stretch lg:p-0"
    >
      <div className="grid flex-1 gap-0 sm:grid-cols-2 lg:grid-cols-4">
        <div className="group border-b border-zinc-200 p-4 lg:border-b-0 lg:border-r">
          <span className="flex items-center gap-2 text-[10px] font-bold tracking-[.16em] text-zinc-500">
            <MapPin size={13} />
            FROM
          </span>
          <LocationField
            variant="compact"
            name="from"
            label="Pickup location"
            placeholder="Pickup location"
            inputClassName={locationInput}
            allowCurrentLocation
          />
        </div>
        <div className="group border-b border-zinc-200 p-4 lg:border-b-0 lg:border-r">
          <span className="flex items-center gap-2 text-[10px] font-bold tracking-[.16em] text-zinc-500">
            <MapPin size={13} />
            TO
          </span>
          <LocationField
            variant="compact"
            name="to"
            label="Destination"
            placeholder="Destination"
            inputClassName={locationInput}
          />
        </div>
        <label className="group border-b border-zinc-200 p-4 lg:border-b-0 lg:border-r">
          <span className="flex items-center gap-2 text-[10px] font-bold tracking-[.16em] text-zinc-500">
            <CalendarDays size={13} />
            DATE
          </span>
          <input
            name="date"
            aria-label="Journey date"
            type="date"
            className="mt-2 w-full bg-transparent text-sm outline-none"
          />
        </label>
        <label className="group p-4">
          <span className="flex items-center gap-2 text-[10px] font-bold tracking-[.16em] text-zinc-500">
            <Users size={13} />
            PASSENGERS
          </span>
          <select
            name="passengers"
            aria-label="Passengers"
            defaultValue="2"
            className="mt-2 w-full bg-transparent text-sm outline-none"
          >
            <option>1</option>
            <option>2</option>
            <option>3</option>
            <option>4</option>
            <option value="5">5+</option>
          </select>
        </label>
      </div>
      <button className="mt-3 flex min-h-16 items-center justify-center gap-3 bg-[#111] px-7 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 lg:mt-0">
        Check Availability <ArrowRight size={17} />
      </button>
      {error && (
        <p
          role="alert"
          className="absolute -bottom-7 left-0 text-sm text-red-200"
        >
          {error}
        </p>
      )}
    </form>
  );
}
