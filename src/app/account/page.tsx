import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BookingList } from "@/components/account/BookingList";
import { AddToCalendar, PageTitle, Progress, Route } from "@/components/account/ui";
import { getMyBookings } from "@/lib/portal";

export default async function Overview() {
  const bookings = await getMyBookings();
  const open = bookings.filter((b) => !["completed", "cancelled"].includes(b.status)).reverse();
  const [next, ...later] = open;

  // Routes taken before, most frequent first.
  const counts = new Map<string, { from: string; to: string; n: number }>();
  for (const b of bookings.filter((b) => b.status !== "cancelled")) {
    const key = `${b.pickup}|${b.destination}`;
    counts.set(key, { from: b.pickup, to: b.destination, n: (counts.get(key)?.n ?? 0) + 1 });
  }
  const usual = [...counts.values()].sort((a, b) => b.n - a.n).slice(0, 3);

  return (
    <>
      <PageTitle kicker="Overview" title="Where to next?" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[1.7fr_1fr]">
        {next ? (
          <section className="bg-black p-6 text-white sm:p-10">
            <p className="eyebrow text-zinc-400">Next journey · {next.reference}</p>
            <p className="display-text mb-8 mt-3 text-3xl">{next.travel_date} at {next.travel_time.slice(0, 5)}</p>
            <Route large from={next.pickup} to={next.destination} />
            <div className="mb-8 mt-10"><Progress status={next.status} /></div>
            <AddToCalendar start={`${next.travel_date}T${next.travel_time.slice(0, 5)}:00+01:00`} title={`Northline ${next.reference}`} place={next.pickup} />
          </section>
        ) : (
          <section className="bg-black p-6 text-white sm:p-10">
            <p className="display-text text-3xl">No journey planned.</p>
            <p className="mt-3 text-zinc-400">Your next one will appear here.</p>
          </section>
        )}
        <aside>
          <Link href="/booking" className="flex items-center justify-between border border-black p-5 font-semibold hover:bg-black hover:text-white">
            Book a journey <ArrowRight size={20} aria-hidden />
          </Link>
          {usual.length > 0 && <h2 className="eyebrow mt-8 text-zinc-500">Your usual routes</h2>}
          {usual.map((r) => (
            <Link key={`${r.from}|${r.to}`} href={`/booking?${new URLSearchParams({ from: r.from, to: r.to })}`} className="group flex items-center gap-4 border-b border-zinc-200 py-5">
              <span className="min-w-0 flex-1"><Route from={r.from} to={r.to} /></span>
              <ArrowRight size={18} className="shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          ))}
        </aside>
      </div>
      {later.length > 0 && (
        <>
          <h2 className="display-text mt-14 text-2xl">After that</h2>
          <BookingList bookings={later} empty="" />
        </>
      )}
    </>
  );
}
