import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft, Briefcase, Calendar, Car, CircleDot, Clock, Mail,
  MapPin, MessageCircle, Phone, Save, StickyNote, Users,
} from "lucide-react";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AssignPanel } from "@/components/admin/AssignPanel";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { requireAdmin, STATUSES } from "@/lib/admin";
import { updateStatus } from "../../actions";

const RESULTS: Record<string, string> = {
  saved: "Status saved.",
  failed: "Status wasn’t saved. Completed and cancelled bookings can’t change.",
  assigned: "Driver assigned.",
  driver_busy: "That driver already has a trip at this time. Choose another driver.",
  vehicle_busy: "That vehicle is already booked at this time. Choose another vehicle.",
  assign_failed: "The trip wasn’t assigned. Check the driver and hours, then try again.",
};

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ result?: string }>;
}) {
  const { supabase, user } = await requireAdmin();
  const { id } = await params;
  const { result } = await searchParams;

  const { data: b } = await supabase.from("bookings").select("*").eq("id", id).maybeSingle();
  if (!b) notFound();

  const details = [
    { label: "Journey", value: b.journey_type, Icon: Briefcase },
    { label: "Vehicle", value: b.vehicle, Icon: Car },
    { label: "Date", value: b.travel_date, Icon: Calendar },
    { label: "Time", value: b.travel_time.slice(0, 5), Icon: Clock },
    { label: "Passengers", value: b.passengers, Icon: Users },
  ];
  // Local numbers such as 0803… need the country code for WhatsApp.
  const whatsapp = b.phone.replace(/\D/g, "").replace(/^0/, "234");
  const contact = "flex items-center gap-2 border border-black px-4 py-3 text-sm font-semibold hover:bg-black hover:text-white";

  return (
    <>
      <AdminHeader email={user.email} />
      <main className="page-shell py-10">
        <Link href="/admin" className="inline-flex items-center gap-2 text-sm">
          <ArrowLeft size={16} aria-hidden /> Back to bookings
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <h1 className="display-text text-4xl sm:text-5xl">{b.name}</h1>
          <StatusBadge status={b.status} />
        </div>
        <p className="mt-2 text-sm text-zinc-500">
          Received {new Date(b.created_at).toLocaleString("en-NG", { timeZone: "Africa/Lagos" })}
        </p>

        {result && RESULTS[result] && (
          <p role="status" className={`mt-6 border p-4 text-sm ${result === "saved" || result === "assigned" ? "border-emerald-700 text-emerald-800" : "border-red-700 text-red-700"}`}>
            {RESULTS[result]}
          </p>
        )}

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <div className="space-y-6 bg-black p-6 text-white sm:p-8">
              <p className="flex gap-4">
                <CircleDot className="shrink-0" aria-hidden />
                <span><span className="block text-sm text-zinc-400">From</span><span className="text-xl">{b.pickup}</span></span>
              </p>
              <p className="flex gap-4">
                <MapPin className="shrink-0" aria-hidden />
                <span><span className="block text-sm text-zinc-400">To</span><span className="text-xl">{b.destination}</span></span>
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-px border border-zinc-200 bg-zinc-200 sm:grid-cols-3">
              {details.map(({ label, value, Icon }, i) => (
                <div key={label} className={`bg-white p-5 ${i === 4 ? "sm:col-span-2" : ""}`}>
                  <dt className="flex items-center gap-2 text-sm text-zinc-500"><Icon size={16} aria-hidden /> {label}</dt>
                  <dd className="mt-2 font-semibold">{value}</dd>
                </div>
              ))}
              <div className="bg-white p-5 sm:hidden" />
            </dl>

            <div className="mt-6">
              <h2 className="flex items-center gap-2 font-semibold"><StickyNote size={18} aria-hidden /> Notes</h2>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm">{b.notes ?? "No notes from the customer."}</p>
            </div>
          </div>

          <div className="space-y-6">
          {["new", "contacted", "confirmed", "assigned"].includes(b.status) && (
            <AssignPanel bookingId={b.id} vehicleName={b.vehicle} />
          )}
          <aside className="h-fit space-y-6 border border-zinc-200 p-6">
            <h2 className="display-text text-xl">Contact customer</h2>
            <div className="space-y-2">
              <a href={`tel:${b.phone}`} className={contact}><Phone size={16} aria-hidden /> {b.phone}</a>
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className={contact}>
                <MessageCircle size={16} aria-hidden /> WhatsApp
              </a>
              <a href={`mailto:${b.email}`} className={`${contact} break-all`}><Mail size={16} className="shrink-0" aria-hidden /> {b.email}</a>
            </div>

            <form action={updateStatus.bind(null, id)} className="border-t border-zinc-200 pt-6">
              <label className="block text-sm">
                Status
                <select key={b.status} name="status" defaultValue={b.status} className="contact-input capitalize">
                  {STATUSES.filter((s) => s !== "assigned" || b.status === "assigned").map((s) => (
                    <option key={s} value={s}>{s.replace("_", " ")}</option>
                  ))}
                </select>
              </label>
              <button className="mt-3 flex w-full items-center justify-center gap-2 bg-black p-3 text-sm font-semibold text-white">
                <Save size={16} aria-hidden /> Save status
              </button>
            </form>
          </aside>
          </div>
        </div>
      </main>
    </>
  );
}
