"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = {
  client: [["/account", "Overview"], ["/account/bookings", "My bookings"], ["/account/track", "Track journey"], ["/account/places", "Places"], ["/account/insights", "Insights"], ["/account/profile", "Profile"], ["/account/support", "Support"]],
  driver: [["/driver", "Overview"], ["/driver/trips", "My trips"], ["/driver/history", "History"], ["/driver/profile", "Profile"], ["/driver/support", "Support"]],
};

export function DashboardNav({ role }: { role: keyof typeof LINKS }) {
  const path = usePathname();
  return (
    <nav aria-label="Dashboard" className="page-shell flex gap-6 overflow-x-auto border-t border-white/15 text-sm">
      {LINKS[role].map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
          className={`shrink-0 border-b-2 py-3 ${path === href ? "border-white" : "border-transparent text-zinc-400 hover:text-white"}`}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
