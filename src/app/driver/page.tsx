import { PageTitle } from "@/components/account/ui";
import { TripCard } from "@/components/driver/TripCard";
import { getMyTrips } from "@/lib/portal";

export default async function Overview({ searchParams }: { searchParams: Promise<{ failed?: string }> }) {
  const { failed } = await searchParams;
  const trips = await getMyTrips();
  const open = trips.filter((t) => !["completed", "cancelled"].includes(t.booking.status));
  const current = open.find((t) => t.booking.status !== "assigned") ?? open[0];
  return (
    <>
      <PageTitle kicker="Driver" title="Your day." />
      <p className="mt-4 text-zinc-500">{open.length} assigned · {trips.filter((t) => t.booking.status === "completed").length} recently completed</p>
      {failed && <p role="alert" className="mt-4 text-red-700">The status wasn’t updated. Refresh and try again.</p>}
      <h2 className="display-text mt-10 text-2xl">Current or next trip</h2>
      {current ? <ul className="mt-4 max-w-xl"><TripCard trip={current} /></ul> : <p className="mt-4">No upcoming trips.</p>}
    </>
  );
}
