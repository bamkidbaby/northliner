import Link from "next/link";
import { Briefcase, CalendarCheck, Car, ExternalLink, LogOut, Quote, Users } from "lucide-react";
import { signOut } from "@/app/login/actions";

const links = [
  { href: "/admin", label: "Bookings", Icon: CalendarCheck },
  { href: "/admin/drivers", label: "Drivers", Icon: Users },
  { href: "/admin/content/fleet", label: "Fleet", Icon: Car },
  { href: "/admin/content/services", label: "Services", Icon: Briefcase },
  { href: "/admin/content/testimonials", label: "Testimonials", Icon: Quote },
];

export function AdminHeader({ email }: { email?: string }) {
  return (
    <header className="bg-black text-white">
      <div className="page-shell flex min-h-20 items-center justify-between gap-4">
        <Link href="/admin" className="display-text text-lg tracking-[0.2em]">NORTHLINE</Link>
        <div className="flex items-center gap-5 text-sm">
          <span className="hidden text-zinc-400 md:inline">{email}</span>
          <Link href="/" className="flex items-center gap-2">
            <ExternalLink size={16} aria-hidden /> <span className="hidden sm:inline">View site</span>
          </Link>
          <form action={signOut}>
            <button className="flex items-center gap-2 border border-white/30 px-4 py-2 hover:bg-white hover:text-black">
              <LogOut size={16} aria-hidden /> Sign out
            </button>
          </form>
        </div>
      </div>
      <nav aria-label="Admin sections" className="page-shell flex gap-6 overflow-x-auto border-t border-white/15 py-3 text-sm">
        {links.map(({ href, label, Icon }) => (
          <Link key={href} href={href} className="flex shrink-0 items-center gap-2 hover:underline">
            <Icon size={16} aria-hidden /> {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
