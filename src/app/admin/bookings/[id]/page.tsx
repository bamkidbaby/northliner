import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin, STATUSES } from "@/lib/admin";
import { updateStatus } from "../../actions";

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ result?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const { id } = await params;
  const { result } = await searchParams;

  const { data: b } = await supabase.from("bookings").select("*").eq("id", id).maybeSingle();
  if (!b) notFound();

  const rows = [
    ["Journey", b.journey_type],
    ["Vehicle", b.vehicle],
    ["From", b.pickup],
    ["To", b.destination],
    ["Date", b.travel_date],
    ["Time", b.travel_time.slice(0, 5)],
    ["Passengers", b.passengers],
    ["Notes", b.notes ?? "None"],
    ["Received", new Date(b.created_at).toLocaleString("en-NG", { timeZone: "Africa/Lagos" })],
  ];

  return (
    <div className="max-w-2xl">
      <Link href="/admin" className="text-sm underline">Back to bookings</Link>
      <h1 className="display-text mt-4 text-3xl">{b.name}</h1>
      <p className="mt-2 flex flex-wrap gap-4 text-sm underline">
        <a href={`tel:${b.phone}`}>{b.phone}</a>
        <a href={`mailto:${b.email}`}>{b.email}</a>
      </p>

      <dl className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[8rem_1fr] gap-4 py-3">
            <dt className="text-zinc-500">{label}</dt>
            <dd className="whitespace-pre-wrap break-words">{value}</dd>
          </div>
        ))}
      </dl>

      <form action={updateStatus.bind(null, id)} className="mt-6 flex items-end gap-3">
        <label className="flex-1 text-sm">
          Status
          <select key={b.status} name="status" defaultValue={b.status} className="contact-input capitalize">
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <button className="bg-black px-5 py-3 text-sm font-semibold text-white">Save status</button>
      </form>
      {result && (
        <p role="status" className="mt-3 text-sm">
          {result === "saved" ? "Status saved." : "Status wasn’t saved. Try again."}
        </p>
      )}
    </div>
  );
}
