import Link from "next/link";
import { StatusBadge } from "@/components/admin/StatusBadge";
import type { getMyBookings } from "@/lib/portal";

export function BookingList({ bookings, empty }: { bookings: Awaited<ReturnType<typeof getMyBookings>>; empty: string }) {
  if (!bookings.length) return <p className="mt-6 text-zinc-500">{empty}</p>;
  return (
    <ul className="mt-6 border-t border-black">
      {bookings.map((b) => (
        <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 py-5 text-sm">
          <div>
            <p className="font-semibold">{b.travel_date}, {b.travel_time.slice(0, 5)} · {b.reference}</p>
            <p className="mt-1 text-base">{b.pickup} to {b.destination}</p>
            <p className="mt-1 text-zinc-500">{b.vehicle} · {b.passengers} passenger(s)</p>
          </div>
          <div className="flex items-center gap-4">
            <StatusBadge status={b.status} />
            <Link className="underline" href={`/booking?${new URLSearchParams({ from: b.pickup, to: b.destination })}`}>Book again</Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
