import { PageTitle } from "@/components/account/ui";
import { getMyBookings } from "@/lib/portal";

export default async function Insights() {
  const trips = (await getMyBookings()).filter((b) => b.status === "completed");
  const top = (values: string[]) => {
    const counts = new Map<string, number>();
    values.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));
    return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Not yet";
  };
  // The last six months, oldest first.
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1));
    const key = d.toISOString().slice(0, 7);
    return { key, name: d.toLocaleString("en-NG", { month: "short", timeZone: "UTC" }), n: trips.filter((t) => t.travel_date.startsWith(key)).length };
  });
  const max = Math.max(1, ...months.map((m) => m.n));

  return (
    <>
      <PageTitle kicker="Completed journeys" title="Your travel." />
      <dl className="mt-8 grid gap-px bg-zinc-200 md:grid-cols-3">
        {[["Journeys", trips.length], ["Favourite destination", top(trips.map((t) => t.destination))], ["Preferred vehicle", top(trips.map((t) => t.vehicle))]].map(([term, value]) => (
          <div key={term} className="bg-white py-8 md:px-6">
            <dt className="eyebrow text-zinc-500">{term}</dt>
            <dd className="display-text mt-3 text-4xl tracking-[-0.04em]">{value}</dd>
          </div>
        ))}
      </dl>
      <section className="mt-10 bg-black p-7 text-white sm:p-10">
        <h2 className="eyebrow text-zinc-400">Last six months</h2>
        <div className="mt-8 grid h-56 grid-cols-6 items-end gap-3">
          {months.map((m) => (
            <div key={m.key} className="flex h-full flex-col justify-end text-center text-sm">
              <span className="mb-2">{m.n}</span>
              <span className="bg-white" style={{ height: `${Math.max(1, (m.n / max) * 75)}%` }} />
              <span className="mt-3 text-zinc-500">{m.name}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
