import Link from "next/link";
import { CalendarCheck, History, User } from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { redirect } from "next/navigation";
import { DashboardHeader } from "@/components/account/DashboardHeader";
import { getCurrentUser, getRole, homePathFor } from "@/lib/auth/roles";
import { normalisePhone } from "@/lib/phone";
import { getContact } from "@/lib/queries";
import { createSessionClient } from "@/lib/supabase-server";
import { ProfileForm } from "./ProfileForm";

export const metadata = { title: "My account", robots: { index: false } };

const label = (s: string) => s.replace("_", " ");
const day = (iso: string) =>
  new Intl.DateTimeFormat("en-NG", { timeZone: "Africa/Lagos", dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  const role = await getRole(user.id);
  if (role !== "client") redirect(homePathFor(role));

  const supabase = await createSessionClient();
  await supabase.rpc("claim_guest_bookings");
  const [{ data, error }, profile, contact] = await Promise.all([
    supabase
      .from("bookings")
      .select("id, reference, travel_date, travel_time, pickup, destination, passengers, vehicle, status, booking_status_events(status, created_at)")
      .eq("customer_id", user.id)
      .order("travel_date", { ascending: false }),
    supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle(),
    getContact(),
  ]);

  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
  const all = data ?? [];
  const upcoming = all
    .filter((b) => b.travel_date >= today && !["completed", "cancelled"].includes(b.status))
    .reverse();
  const past = all.filter((b) => !upcoming.includes(b));
  const whatsapp = contact.phoneHref.replace(/\D/g, "");

  const card = (b: (typeof all)[number]) => (
    <li key={b.id} className="border border-zinc-200 p-5 text-sm">
      <div className="flex justify-between gap-3">
        <span className="font-semibold">{b.travel_date}, {b.travel_time.slice(0, 5)}</span>
        <StatusBadge status={b.status} />
      </div>
      <p className="mt-3 text-base">{b.pickup} to {b.destination}</p>
      <p className="mt-1 text-zinc-500">{b.reference} · {b.vehicle} · {b.passengers} passenger(s)</p>
      <details className="mt-3">
        <summary className="cursor-pointer underline">Status history</summary>
        <ul className="mt-2 space-y-1">
          {[...b.booking_status_events]
            .sort((x, y) => x.created_at.localeCompare(y.created_at))
            .map((e) => (
              <li key={e.created_at} className="capitalize">{label(e.status)}: {day(e.created_at)}</li>
            ))}
        </ul>
      </details>
      <div className="mt-4 flex flex-wrap gap-4 font-semibold underline">
        <Link href={`/booking?${new URLSearchParams({ from: b.pickup, to: b.destination, passengers: String(b.passengers) })}`}>
          Book again
        </Link>
        <a
          href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hello Northline, I need help with booking ${b.reference}.`)}`}
          target="_blank"
          rel="noreferrer"
        >
          Change, cancel or get help
        </a>
      </div>
    </li>
  );

  return (
    <>
      <DashboardHeader
        email={user.email}
        home="/account"
        links={[
          { href: "#upcoming", label: "Upcoming", Icon: CalendarCheck },
          { href: "#history", label: "History", Icon: History },
          { href: "#details", label: "My details", Icon: User },
        ]}
      />
      <div className="page-shell py-12">
      <p className="eyebrow text-zinc-500">My account</p>
      <h1 className="display-text mt-3 text-4xl sm:text-5xl">
        Hello{profile.data?.full_name ? `, ${profile.data.full_name.split(" ")[0]}` : ""}.
      </h1>
      <dl className="mt-8 grid grid-cols-3 gap-px border border-zinc-200 bg-zinc-200">
        {[["Upcoming", upcoming.length], ["Completed", all.filter((b) => b.status === "completed").length], ["All bookings", all.length]].map(([name, count]) => (
          <div key={name} className="bg-white p-4">
            <dt className="text-sm text-zinc-500">{name}</dt>
            <dd className="display-text text-3xl">{count}</dd>
          </div>
        ))}
      </dl>
      <Link href="/booking" className="mt-4 block bg-black p-4 text-center text-sm font-semibold text-white">Book a journey</Link>

      <h2 id="upcoming" className="display-text mt-10 text-2xl">Upcoming journeys</h2>
      {error ? (
        <p role="alert" className="mt-4 text-red-700">Your bookings couldn’t load. Refresh to try again.</p>
      ) : upcoming.length ? (
        <ul className="mt-4 grid gap-4 lg:grid-cols-2">{upcoming.map(card)}</ul>
      ) : (
        <p className="mt-4">Nothing coming up.</p>
      )}
      <div id="history" />
      {past.length > 0 && (
        <>
          <h2 className="display-text mt-10 text-2xl">History</h2>
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">{past.map(card)}</ul>
        </>
      )}

      <h2 id="details" className="display-text mt-10 text-2xl">My details</h2>
      <ProfileForm name={profile.data?.full_name ?? ""} phone={normalisePhone(profile.data?.phone ?? "") ?? ""} />
      </div>
    </>
  );
}
