import Link from "next/link";
import { ArrowRight, Calendar, Car, CircleAlert, Inbox, MapPin } from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { STATUS_ICONS, StatusBadge } from "@/components/admin/StatusBadge";
import { requireAdmin, STATUSES } from "@/lib/admin";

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

  const [{ data: bookings, error }, ...counts] = await Promise.all([
    query,
    ...STATUSES.map((s) =>
      supabase.from("bookings").select("id", { count: "exact", head: true }).eq("status", s),
    ),
  ]);
  const totals: Record<string, number> = {
    all: counts.reduce((sum, c) => sum + (c.count ?? 0), 0),
  };
  STATUSES.forEach((s, i) => (totals[s] = counts[i].count ?? 0));

  return (
    <>
      <AdminHeader email={user.email} />
      <main className="page-shell py-12">
        <p className="eyebrow text-zinc-500">Operations</p>
        <h1 className="display-text mt-3 text-4xl sm:text-5xl">Journeys to manage.</h1>

        <nav aria-label="Filter by status" className="mt-10 grid grid-cols-2 gap-px border border-zinc-200 bg-zinc-200 md:grid-cols-5">
          {["all", ...STATUSES].map((s) => {
            const Icon = STATUS_ICONS[s];
            const current = s === (active ?? "all");
            return (
              <Link
                key={s}
                href={s === "all" ? "/admin" : `/admin?status=${s}`}
                aria-current={current ? "page" : undefined}
                className={`p-5 ${current ? "bg-black text-white" : "bg-white hover:bg-zinc-50"}`}
              >
                <Icon size={20} aria-hidden />
                <span className="display-text mt-4 block text-3xl">{totals[s]}</span>
                <span className="text-sm capitalize">{s.replace("_", " ")}</span>
              </Link>
            );
          })}
        </nav>

        {error ? (
          <p role="alert" className="mt-10 flex items-center gap-2 text-red-700">
            <CircleAlert size={18} aria-hidden /> Bookings couldn’t load. Refresh to try again.
          </p>
        ) : !bookings.length ? (
          <div className="mt-10 border border-dashed border-zinc-300 p-12 text-center text-zinc-500">
            <Inbox className="mx-auto mb-3" aria-hidden />
            No {active?.replace("_", " ")} bookings yet.
          </div>
        ) : (
          <ul className="mt-10 border-t border-black">
            {bookings.map((b) => (
              <li key={b.id} className="border-b border-zinc-200">
                <Link href={`/admin/bookings/${b.id}`} className="group grid gap-3 py-5 text-sm hover:bg-zinc-50 md:grid-cols-[11rem_1fr_1.3fr_8rem_1.5rem] md:items-center md:px-3">
                  <span className="flex items-center gap-2 font-semibold">
                    <Calendar size={16} aria-hidden /> {b.travel_date}, {b.travel_time.slice(0, 5)}
                  </span>
                  <span>
                    <span className="block text-base font-semibold">{b.name}</span>
                    <span className="flex items-center gap-2 text-zinc-500"><Car size={14} aria-hidden /> {b.vehicle}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <MapPin size={16} className="shrink-0" aria-hidden /> {b.pickup} to {b.destination}
                  </span>
                  <StatusBadge status={b.status} />
                  <ArrowRight size={18} className="hidden transition-transform group-hover:translate-x-1 md:block" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
