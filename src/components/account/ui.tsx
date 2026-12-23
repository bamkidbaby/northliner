import { CalendarPlus } from "lucide-react";

export function PageTitle({ kicker, title }: { kicker: string; title: string }) {
  return (
    <header className="border-b border-black pb-8">
      <p className="eyebrow text-zinc-500">{kicker}</p>
      <h1 className="display-text mt-3 text-5xl leading-[0.95] tracking-[-0.05em] sm:text-7xl">{title}</h1>
    </header>
  );
}

/** Pickup to destination, drawn as a route. */
export function Route({ from, to, large }: { from: string; to: string; large?: boolean }) {
  return (
    <ol className={`relative space-y-4 pl-6 before:absolute before:bottom-3 before:left-[5px] before:top-3 before:w-px before:bg-current before:opacity-30 ${large ? "text-2xl sm:text-3xl" : "text-base"}`}>
      <li className="relative before:absolute before:-left-6 before:top-[0.45em] before:size-[11px] before:rounded-full before:bg-current">{from}</li>
      <li className="relative before:absolute before:-left-6 before:top-[0.45em] before:size-[11px] before:border before:border-current before:bg-transparent">{to}</li>
    </ol>
  );
}

const STEPS = ["new", "confirmed", "assigned", "en_route", "arrived", "in_progress", "completed"];
const NAMES = ["Requested", "Confirmed", "Driver assigned", "On the way", "Arrived", "In journey", "Completed"];

export function Progress({ status }: { status: string }) {
  const step = STEPS.indexOf(status === "contacted" ? "new" : status);
  if (step < 0) return null;
  return (
    <div>
      <div className="flex gap-1" aria-hidden>
        {STEPS.map((s, i) => <span key={s} className={`h-1 flex-1 bg-current ${i <= step ? "" : "opacity-20"}`} />)}
      </div>
      <p className="mt-3 text-sm">{NAMES[step]} · step {step + 1} of {STEPS.length}</p>
    </div>
  );
}

/** Downloads a calendar entry. Lagos is UTC+1 all year. */
export function AddToCalendar({ start, title, place }: { start: string; title: string; place: string }) {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const from = new Date(start);
  const clean = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, " ");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Northline//EN", "BEGIN:VEVENT",
    `UID:${stamp(from)}@northline`, `DTSTAMP:${stamp(from)}`, `DTSTART:${stamp(from)}`,
    `DTEND:${stamp(new Date(from.getTime() + 36e5))}`, `SUMMARY:${clean(title)}`, `LOCATION:${clean(place)}`,
    "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return (
    <a download="northline-journey.ics" href={`data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`} className="inline-flex items-center gap-2 text-sm underline underline-offset-4">
      <CalendarPlus size={16} aria-hidden /> Add to calendar
    </a>
  );
}
