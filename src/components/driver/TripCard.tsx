import { MessageCircle, Navigation, Phone } from "lucide-react";
import { setTripStatus } from "@/app/driver/actions";
import { StatusBadge } from "@/components/admin/StatusBadge";

export type Trip = {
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

export function TripCard({ trip }: { trip: Trip }) {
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

