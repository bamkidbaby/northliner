import { MessageCircle, Navigation, Phone } from "lucide-react";
import { setTripStatus } from "@/app/driver/actions";
import { AddToCalendar, Progress, Route } from "@/components/account/ui";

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

function directions(b: Trip["booking"]) {
  // Head to the pickup until the passenger is on board.
  const out = b.status === "in_progress";
  const lat = out ? b.destination_lat : b.pickup_lat;
  const lng = out ? b.destination_lng : b.pickup_lng;
  const target = lat != null && lng != null ? `${lat},${lng}` : out ? b.destination : b.pickup;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(target)}`;
}

const button = "flex items-center justify-center gap-2 border-r border-zinc-200 py-4 text-sm font-semibold last:border-r-0 hover:bg-zinc-100";

export function TripCard({ trip }: { trip: Trip }) {
  const b = trip.booking;
  const next = NEXT[b.status];
  const time = new Intl.DateTimeFormat("en-NG", { timeZone: "Africa/Lagos", hour: "2-digit", minute: "2-digit" }).format(new Date(trip.starts_at));
  const phone = b.phone.replace(/\D/g, "").replace(/^0/, "234");
  const hello = `Hello ${b.name}, this is your Northline driver for booking ${b.reference}.`;

  return (
    <li className="border border-black">
      <div className="p-5 sm:p-7">
        <div className="flex items-baseline justify-between gap-3">
          <p className="display-text text-4xl tracking-[-0.05em]">{time}</p>
          <p className="text-sm text-zinc-500">{b.reference}</p>
        </div>
        <div className="my-6"><Route from={b.pickup} to={b.destination} /></div>
        <Progress status={b.status} />
        <p className="mt-5 font-semibold">{b.name}</p>
        <p className="text-sm text-zinc-500">{b.passengers} passenger(s) · {b.vehicle}</p>
        {b.notes && <p className="mt-4 whitespace-pre-wrap break-words border-l-2 border-black pl-3 text-sm">{b.notes}</p>}
        {b.status === "assigned" && (
          <div className="mt-4"><AddToCalendar start={trip.starts_at} title={`Trip ${b.reference}`} place={b.pickup} /></div>
        )}
      </div>
      {next && (
        <>
          <div className="grid grid-cols-3 border-t border-zinc-200">
            <a href={`tel:${b.phone}`} className={button}><Phone size={16} aria-hidden /> Call</a>
            <a href={`https://wa.me/${phone}?text=${encodeURIComponent(hello)}`} target="_blank" rel="noreferrer" className={button}>
              <MessageCircle size={16} aria-hidden /> Message
            </a>
            <a href={directions(b)} target="_blank" rel="noreferrer" className={button}>
              <Navigation size={16} aria-hidden /> Navigate
            </a>
          </div>
          <form action={setTripStatus.bind(null, b.id, next.status)}>
            {next.status === "completed" && (
              <label className="flex items-center gap-2 border-t border-zinc-200 p-4 text-sm">
                <input type="checkbox" required className="size-5" /> The passenger has been dropped off
              </label>
            )}
            <button className="w-full bg-black px-5 py-5 font-semibold text-white hover:bg-zinc-800">{next.label}</button>
          </form>
        </>
      )}
    </li>
  );
}
