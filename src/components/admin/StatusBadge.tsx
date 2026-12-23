import {
  Car, CircleCheck, CircleX, Flag, Inbox, List, MapPin, Navigation, PhoneCall, UserCheck,
} from "lucide-react";

export const STATUS_ICONS: Record<string, typeof Inbox> = {
  all: List,
  new: Inbox,
  contacted: PhoneCall,
  confirmed: CircleCheck,
  cancelled: CircleX,
  assigned: UserCheck,
  en_route: Navigation,
  arrived: MapPin,
  in_progress: Car,
  completed: Flag,
};

const styles: Record<string, string> = {
  new: "border-black bg-black text-white",
  contacted: "border-black text-black",
  confirmed: "border-emerald-700 text-emerald-800",
  cancelled: "border-zinc-300 text-zinc-500",
  assigned: "border-blue-700 text-blue-800",
  en_route: "border-amber-600 text-amber-700",
  arrived: "border-amber-600 text-amber-700",
  in_progress: "border-amber-600 bg-amber-50 text-amber-800",
  completed: "border-zinc-800 bg-zinc-100 text-zinc-800",
};

export function StatusBadge({ status }: { status: string }) {
  const Icon = STATUS_ICONS[status] ?? Inbox;
  return (
    <span className={`inline-flex w-fit items-center gap-2 border px-3 py-1 text-xs font-semibold capitalize ${styles[status] ?? ""}`}>
      <Icon size={14} aria-hidden /> {status.replace("_", " ")}
    </span>
  );
}
