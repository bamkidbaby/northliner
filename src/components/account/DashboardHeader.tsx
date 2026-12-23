import Link from "next/link";
import { SignOutButton } from "@/components/auth/SignOutButton";

export function DashboardHeader({ title, email }: { title: string; email?: string }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-black pb-6">
      <div>
        <h1 className="display-text text-4xl">{title}</h1>
        {email && <p className="mt-2 break-all text-sm text-zinc-500">{email}</p>}
        <Link href="/reset-password" className="mt-2 inline-block text-sm underline">Change password</Link>
      </div>
      <SignOutButton />
    </header>
  );
}
