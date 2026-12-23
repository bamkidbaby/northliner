import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageTitle } from "@/components/account/ui";
import { getMyBookings } from "@/lib/portal";

export default async function Places() {
  const counts = new Map<string, number>();
  for (const b of await getMyBookings()) {
    if (b.status === "cancelled") continue;
    for (const place of [b.pickup, b.destination]) counts.set(place, (counts.get(place) ?? 0) + 1);
  }
  const places = [...counts].sort((a, b) => b[1] - a[1]);

  return (
    <>
      <PageTitle kicker="From your bookings" title="Your places." />
      {!places.length && <p className="mt-8">Places appear here after your first booking.</p>}
      <ul>
        {places.map(([place, n], i) => (
          <li key={place} className="flex flex-wrap items-center gap-x-8 gap-y-3 border-b border-zinc-200 py-7">
            <span className="display-text w-12 text-3xl text-zinc-300">{String(i + 1).padStart(2, "0")}</span>
            <span className="min-w-0 flex-1">
              <span className="display-text block text-2xl">{place}</span>
              <span className="text-sm text-zinc-500">{n} {n === 1 ? "visit" : "visits"}</span>
            </span>
            <span className="flex gap-5 text-sm font-semibold">
              {[["from", "Pick up here"], ["to", "Go here"]].map(([key, text]) => (
                <Link key={key} href={`/booking?${new URLSearchParams({ [key]: place })}`} className="inline-flex items-center gap-1 underline underline-offset-4">
                  {text} <ArrowUpRight size={14} aria-hidden />
                </Link>
              ))}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
