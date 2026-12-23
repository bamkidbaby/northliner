"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { trackBooking } from "./actions";

const label = (s: string) => s.replace("_", " ");

export function TrackForm() {
  const [state, action, pending] = useActionState(trackBooking, {});
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }
  const booking = state.booking;

  return (
    <>
      <form onSubmit={submit} className="mt-8 space-y-5">
        <label className="block text-sm">
          Booking reference
          <input name="reference" required placeholder="NL-XXXXXX" autoCapitalize="characters" className="contact-input" />
        </label>
        <label className="block text-sm">
          Email or phone number used to book
          <input name="contact" required className="contact-input" />
        </label>
        {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
        <button disabled={pending} className="w-full bg-black px-5 py-4 text-sm font-semibold text-white disabled:opacity-50">
          {pending ? "Checking…" : "Track booking"}
        </button>
      </form>
      {booking && (
        <section role="status" className="mt-10 border border-black p-6">
          <p className="eyebrow text-zinc-500">{booking.reference}</p>
          <h2 className="display-text mt-2 text-3xl capitalize">{label(booking.status)}</h2>
          <dl className="mt-5 space-y-3 text-sm">
            {[["When", booking.when], ["From", booking.pickup], ["To", booking.destination], ["Driver", booking.driver]].map(
              ([term, value]) => value && (
                <div key={term}><dt className="text-zinc-500">{term}</dt><dd>{value}</dd></div>
              ),
            )}
          </dl>
          <ul className="mt-5 space-y-2 border-t border-zinc-200 pt-5 text-sm">
            {booking.timeline.map((e) => (
              <li key={e.at} className="flex justify-between gap-3">
                <span className="capitalize">{label(e.status)}</span>
                <span className="text-zinc-500">
                  {new Date(e.at).toLocaleString("en-NG", { timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short" })}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
