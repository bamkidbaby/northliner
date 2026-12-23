import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { navigation } from "@/lib/data";
import { getContact } from "@/lib/queries";
import { getCurrentUser, getRole, homePathFor } from "@/lib/auth/roles";
import { signOut } from "@/app/login/actions";

export async function Footer() {
  const [contact, user] = await Promise.all([getContact(), getCurrentUser()]);

  let account = { label: "Sign in", href: "/login" };
  if (user) {
    const role = await getRole(user.id);
    const label = { admin: "Dashboard", driver: "My trips", client: "My account" }[role];
    account = { label, href: homePathFor(role) };
  }
  return (
    <footer className="bg-[#080808] text-white">
      <div className="mx-auto max-w-[1440px] px-5 pb-8 pt-16 sm:px-8 lg:px-12 lg:pt-20">
        <div className="grid gap-14 border-b border-white/15 pb-14 lg:grid-cols-[1.4fr_.8fr_.9fr]">
          <div>
            <Link href="/" className="text-lg font-bold tracking-[0.14em]">
              NORTHLINE
            </Link>
            <p className="mt-5 max-w-xs text-[15px] leading-6 text-zinc-400">
              Premium transportation for modern travel.
            </p>
          </div>
          <div>
            <p className="eyebrow text-white/60">Explore</p>
            <div className="mt-5 grid grid-cols-2 gap-y-3">
              {navigation.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm text-zinc-300 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/booking"
                className="text-sm text-zinc-300 hover:text-white"
              >
                Book a Journey
              </Link>
              <Link href="/track" className="text-sm text-zinc-300 hover:text-white">
                Track booking
              </Link>
              <Link
                href={account.href}
                className="text-sm text-zinc-300 hover:text-white"
              >
                {account.label}
              </Link>
              {user && (
                <form action={signOut}>
                  <button className="text-sm text-zinc-300 hover:text-white">Sign out</button>
                </form>
              )}
            </div>
          </div>
          <div>
            <p className="eyebrow text-white/60">Contact</p>
            <div className="mt-5 space-y-3 text-sm text-zinc-300">
              <a href={contact.phoneHref} className="block hover:text-white">
                {contact.phone}
              </a>
              <a href={contact.emailHref} className="block hover:text-white">
                {contact.email}
              </a>
              <p className="max-w-[230px] leading-6">{contact.address}</p>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-5 pt-7 text-xs text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Northline. All rights reserved.</p>
          <div className="flex gap-5">
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms</Link>
            <a
              className="inline-flex items-center gap-1"
              href="https://www.instagram.com"
              target="_blank"
              rel="noreferrer"
            >
              Instagram <ArrowUpRight size={12} />
            </a>
            <a
              className="inline-flex items-center gap-1"
              href="https://www.linkedin.com"
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn <ArrowUpRight size={12} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
