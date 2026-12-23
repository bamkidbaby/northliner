import { redirect } from "next/navigation";
import { CalendarCheck, CircleCheck, Clock, MessageCircle, Navigation, Phone } from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { DashboardHeader } from "@/components/account/DashboardHeader";
import { getCurrentUser, getRole, homePathFor } from "@/lib/auth/roles";
import { createSessionClient } from "@/lib/supabase-server";
import { setTripStatus } from "./actions";

export const metadata = { title: "My trips", robots: { index: false } };

type Trip = {
  assignment_id: string;
  starts_at: string;
  booking: {
    id: string; reference: string; status: string; name: string; phone: string;
    pickup: string; destination: string; passengers: number; vehicle: string;
    notes: string | null;
    pickup_lat?: number | null; pickup_lng?: number | null;
    destination_lat?: number | null; destination_lng?: number | null;
  };
};

const NEXT: Record<string, { status: string; label: string }> = {
  assigned: { status: "en_route", label: "Start driving to pickup" },
  en_route: { status: "arrived", label: "I’ve arrived at pickup" },
  arrived: { status: "in_progress", label: "Passenger picked up" },
  in_progress: { status: "completed", label: "Complete trip" },
};

const when = (iso: string) =>
  new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos", weekday: "short", day: "numeric", month: "short",
    hour: "numeric", minute: "2-digit",
  }).format(new Date(iso));

function directions(b: Trip["booking"]) {
  // Head to the pickup until the passenger is on board.
  const toDropOff = b.status === "in_progress";
  const lat = toDropOff ? b.destination_lat : b.pickup_lat;
  const lng = toDropOff ? b.destination_lng : b.pickup_lng;
  const target = lat != null && lng != null ? `${lat},${lng}` : toDropOff ? b.destination : b.pickup;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(target)}`;
}

const button = "flex items-center justify-center gap-2 border border-black px-3 py-4 text-sm font-semibold";

function TripCard({ trip }: { trip: Trip }) {
  const b = trip.booking;
  const next = NEXT[b.status];
  const phone = b.phone.replace(/\D/g, "").replace(/^0/, "234");

  return (
    <li className="border border-zinc-200 p-5">
      <div className="flex flex-wrap justify-between gap-2 text-sm">
        <span className="font-semibold">{when(trip.starts_at)}</span>
        <span className="flex items-center gap-3 text-zinc-500">{b.reference} <StatusBadge status={b.status} /></span>
      </div>
      <dl className="mt-4 space-y-3">
        <div><dt className="text-sm text-zinc-500">From</dt><dd className="text-lg">{b.pickup}</dd></div>
        <div><dt className="text-sm text-zinc-500">To</dt><dd className="text-lg">{b.destination}</dd></div>
      </dl>
      <p className="mt-4 text-sm font-semibold">{b.name} · {b.passengers} passenger(s) · {b.vehicle}</p>
      {b.notes && <p className="mt-2 whitespace-pre-wrap break-words text-sm">{b.notes}</p>}

      {next && (
        <>
          <div className="mt-5 grid grid-cols-3 gap-2">
            <a href={`tel:${b.phone}`} className={button}><Phone size={16} aria-hidden /> Call</a>
            <a href={`https://wa.me/${phone}`} target="_blank" rel="noreferrer" className={button}>
              <MessageCircle size={16} aria-hidden /> Chat
            </a>
            <a href={directions(b)} target="_blank" rel="noreferrer" className={button}>
              <Navigation size={16} aria-hidden /> Go
            </a>
          </div>
          <form action={setTripStatus.bind(null, b.id, next.status)} className="mt-3">
            {next.status === "completed" && (
              <label className="mb-3 flex items-center gap-2 text-sm">
                <input type="checkbox" required className="size-5" /> The passenger has been dropped off
              </label>
            )}
            <button className="w-full bg-black px-5 py-5 font-semibold text-white">{next.label}</button>
          </form>
        </>
      )}
    </li>
  );
}

export default async function DriverPage({
  searchParams,
}: {
  searchParams: Promise<{ failed?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/driver");
  const role = await getRole(user.id);
  if (role !== "driver") redirect(homePathFor(role));

  const { failed } = await searchParams;
  const supabase = await createSessionClient();
  const [record, result] = await Promise.all([
    supabase.from("drivers").select("active").eq("user_id", user.id).maybeSingle(),
    supabase.rpc("driver_trips"),
  ]);
  const trips = (result.data ?? []) as Trip[];
  const open = trips.filter((t) => t.booking.status in NEXT);
  const done = trips.filter((t) => t.booking.status === "completed");
  const dateOf = (value: Date) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(value);
  const now = dateOf(new Date());
  const today = open.filter((t) => dateOf(new Date(t.starts_at)) <= now);
  const later = open.filter((t) => !today.includes(t));

  return (
    <>
      <DashboardHeader
        email={user.email}
        home="/driver"
        links={[
          { href: "#today", label: "Today", Icon: CalendarCheck },
          { href: "#upcoming", label: "Upcoming", Icon: Clock },
          { href: "#completed", label: "Completed", Icon: CircleCheck },
        ]}
      />
      <div className="page-shell py-12">
      <p className="eyebrow text-zinc-500">Driver</p>
      <h1 className="display-text mt-3 text-4xl sm:text-5xl">Your trips.</h1>
      <dl className="mt-6 grid grid-cols-3 gap-px border border-zinc-200 bg-zinc-200">
        {[["Today", today.length], ["Upcoming", later.length], ["Completed", done.length]].map(([name, count]) => (
          <div key={name} className="bg-white p-4">
            <dt className="text-sm text-zinc-500">{name}</dt>
            <dd className="display-text text-3xl">{count}</dd>
          </div>
        ))}
      </dl>
      {/* A plain link reloads the list with the latest assignments. */}
      <a href="/driver" className="mt-4 block border border-black p-4 text-center text-sm font-semibold">Refresh trips</a>
      {failed && <p role="alert" className="mt-6 text-red-700">The status wasn’t updated. Refresh and try again.</p>}

      {result.error || record.error ? (
        <p role="alert" className="mt-8 text-red-700">Your trips couldn’t load. Refresh to try again.</p>
      ) : !record.data?.active ? (
        <p className="mt-8">Your driver profile isn’t set up or is inactive. Contact the Northline team.</p>
      ) : !open.length ? (
        <p className="mt-8">No upcoming trips.</p>
      ) : (
        [["Today", today], ["Upcoming", later]].map(([title, list]) =>
          (list as Trip[]).length ? (
            <section key={title as string} id={(title as string).toLowerCase()}>
              <h2 className="display-text mt-8 text-2xl">{title as string}</h2>
              <ul className="mt-4 grid gap-4 lg:grid-cols-2">
                {(list as Trip[]).map((t) => <TripCard key={t.assignment_id} trip={t} />)}
              </ul>
            </section>
          ) : null,
        )
      )}

      {done.length > 0 && (
        <>
          <h2 id="completed" className="display-text mt-10 text-2xl">Recently completed</h2>
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">{done.map((t) => <TripCard key={t.assignment_id} trip={t} />)}</ul>
        </>
      )}
      </div>
    </>
  );
}
