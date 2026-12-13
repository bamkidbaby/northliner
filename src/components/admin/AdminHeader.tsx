import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { signOut } from "@/app/admin/actions";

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
    </header>
  );
}
