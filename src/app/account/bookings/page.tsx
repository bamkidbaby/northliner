import Link from "next/link";
import { BookingList } from "@/components/account/BookingList";
import { getMyBookings } from "@/lib/portal";

export default async function Bookings({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view = "open" } = await searchParams;
  const bookings = (await getMyBookings()).filter((b) =>
    view === "completed" || view === "cancelled" ? b.status === view : !["completed", "cancelled"].includes(b.status),
  );
  return (
    <>
      <h1 className="display-text text-4xl">My bookings</h1>
      <div className="mt-6 flex gap-2 text-sm capitalize">
        {["open", "completed", "cancelled"].map((v) => (
          <Link key={v} href={`/account/bookings?view=${v}`} aria-current={v === view ? "page" : undefined}
            className={`border border-black px-4 py-2 ${v === view ? "bg-black text-white" : ""}`}>{v}</Link>
        ))}
      </div>
      <BookingList bookings={bookings} empty={`No ${view} bookings.`} />
      <p className="mt-6 text-sm">To change or cancel a booking, <Link href="/account/support" className="underline">contact support</Link>.</p>
    </>
  );
}
