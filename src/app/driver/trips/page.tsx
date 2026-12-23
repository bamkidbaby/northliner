import { TripCard } from "@/components/driver/TripCard";
import { getMyTrips } from "@/lib/portal";

export default async function Trips() {
  const trips = (await getMyTrips()).filter((t) => !["completed", "cancelled"].includes(t.booking.status));
  return (
    <>
      <h1 className="display-text text-4xl">My trips</h1>
      {trips.length ? (
        <ul className="mt-8 grid gap-4 lg:grid-cols-2">{trips.map((t) => <TripCard key={t.assignment_id} trip={t} />)}</ul>
      ) : <p className="mt-6">No assigned trips.</p>}
    </>
  );
}
