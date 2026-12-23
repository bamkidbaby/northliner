import Link from "next/link";
import { BookingList } from "@/components/account/BookingList";
import { getMyBookings } from "@/lib/portal";

export default async function Overview() {
  const bookings = await getMyBookings();
  const open = bookings.filter((b) => !["completed", "cancelled"].includes(b.status)).reverse();
  return (
    <>
      <h1 className="display-text text-4xl sm:text-5xl">Welcome back.</h1>
      <p className="mt-3 text-zinc-500">
        {open.length} open · {bookings.filter((b) => b.status === "completed").length} completed · {bookings.length} in total
      </p>
      <Link href="/booking" className="mt-6 inline-block bg-black px-6 py-4 text-sm font-semibold text-white">Book a journey</Link>
      <h2 className="display-text mt-10 text-2xl">Next journeys</h2>
      <BookingList bookings={open.slice(0, 3)} empty="Nothing coming up." />
    </>
  );
}
