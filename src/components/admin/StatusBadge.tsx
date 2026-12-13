import { CircleCheck, CircleX, Inbox, List, PhoneCall } from "lucide-react";

export const STATUS_ICONS: Record<string, typeof Inbox> = {
  all: List,
  new: Inbox,
  contacted: PhoneCall,
  confirmed: CircleCheck,
  cancelled: CircleX,
};

const styles: Record<string, string> = {
  new: "border-black bg-black text-white",
  contacted: "border-black text-black",
  confirmed: "border-emerald-700 text-emerald-800",
  cancelled: "border-zinc-300 text-zinc-500",
};

export function StatusBadge({ status }: { status: string }) {
  const Icon = STATUS_ICONS[status] ?? Inbox;
  return (
    <span className={`inline-flex w-fit items-center gap-2 border px-3 py-1 text-xs font-semibold capitalize ${styles[status] ?? ""}`}>
      <Icon size={14} aria-hidden /> {status}
    </span>
  );
}
