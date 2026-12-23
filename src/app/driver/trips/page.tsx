import { PageTitle } from "@/components/account/ui";
import { TripCard, type Trip } from "@/components/driver/TripCard";
import { getMyTrips } from "@/lib/portal";

const day = (iso: string) =>
  new Intl.DateTimeFormat("en-NG", { timeZone: "Africa/Lagos", weekday: "long", day: "numeric", month: "long" }).format(new Date(iso));

export default async function Trips() {
  const days = new Map<string, Trip[]>();
  const open = (await getMyTrips())
    .filter((t) => !["completed", "cancelled"].includes(t.booking.status))
    .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
  for (const t of open) days.set(day(t.starts_at), [...(days.get(day(t.starts_at)) ?? []), t]);

  return (
    <>
      <PageTitle kicker="Schedule" title="My trips." />
      {!open.length && <p className="mt-8">No assigned trips.</p>}
      {[...days].map(([name, trips]) => (
        <section key={name} className="mt-10 grid gap-4 lg:grid-cols-[14rem_1fr]">
          <h2 className="display-text text-xl">{name}</h2>
          <ul className="grid max-w-2xl gap-5">{trips.map((t) => <TripCard key={t.assignment_id} trip={t} />)}</ul>
        </section>
      ))}
    </>
  );
}
