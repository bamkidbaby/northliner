import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { DashboardNav } from "@/components/account/DashboardNav";
import { signOut } from "@/app/login/actions";

export function DashboardHeader({ email, role }: { email?: string; role: "client" | "driver" }) {
  const home = role === "client" ? "/account" : "/driver";
  return (
    <header className="bg-black text-white">
      <div className="page-shell flex min-h-20 items-center justify-between gap-4">
        <Link href={home} className="display-text text-lg tracking-[0.2em]">NORTHLINE</Link>
        <div className="flex items-center gap-5 text-sm">
          <span className="hidden text-zinc-400 md:inline">{email}</span>
          <Link href="/" className="flex items-center gap-2">
            <ExternalLink size={16} aria-hidden /> <span className="sr-only sm:not-sr-only">View site</span>
          </Link>
          <form action={signOut}>
            <button className="flex items-center gap-2 border border-white/30 px-4 py-2 hover:bg-white hover:text-black">
              <LogOut size={16} aria-hidden /> Sign out
            </button>
          </form>
        </div>
      </div>
      <DashboardNav role={role} />
    </header>
  );
}
