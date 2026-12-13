import Link from "next/link";
import { requireAdmin, STATUSES } from "@/lib/admin";
import { signOut } from "./actions";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { supabase, user } = await requireAdmin();
  const { status } = await searchParams;
  const active = STATUSES.find((s) => s === status);

  let query = supabase
    .from("bookings")
    .select("id, name, pickup, destination, travel_date, travel_time, vehicle, status")
    .order("created_at", { ascending: false })
    .limit(100);
  if (active) query = query.eq("status", active);
  const { data: bookings, error } = await query;

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="display-text text-3xl">Bookings</h1>
        <form action={signOut} className="flex items-center gap-4 text-sm">
          <span className="text-zinc-500">{user.email}</span>
          <button className="border border-black px-3 py-2">Sign out</button>
        </form>
      </header>

      <nav aria-label="Filter by status" className="mt-6 flex flex-wrap gap-2 text-sm capitalize">
        {["all", ...STATUSES].map((s) => {
          const current = s === (active ?? "all");
          return (
            <Link
              key={s}
              href={s === "all" ? "/admin" : `/admin?status=${s}`}
              aria-current={current ? "page" : undefined}
              className={`border px-3 py-2 ${current ? "border-black bg-black text-white" : "border-zinc-300"}`}
            >
              {s}
            </Link>
          );
        })}
      </nav>

      {error ? (
        <p role="alert" className="mt-8 text-red-700">Bookings couldn’t load. Refresh to try again.</p>
      ) : !bookings.length ? (
        <p className="mt-8 text-zinc-500">No {active} bookings yet.</p>
      ) : (
        <ul className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200">
          {bookings.map((b) => (
            <li key={b.id}>
              <Link href={`/admin/bookings/${b.id}`} className="grid gap-1 py-4 text-sm hover:bg-zinc-50 sm:grid-cols-[10rem_1fr_1fr_7rem] sm:gap-4">
                <span className="font-semibold">{b.travel_date} {b.travel_time.slice(0, 5)}</span>
                <span>{b.name}<br /><span className="text-zinc-500">{b.vehicle}</span></span>
                <span>{b.pickup} to {b.destination}</span>
                <span className="capitalize">{b.status}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
