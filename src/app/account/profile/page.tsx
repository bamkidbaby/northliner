import Link from "next/link";
import { MemberCard, monthYear } from "@/components/account/MemberCard";
import { PageTitle } from "@/components/account/ui";
import { normalisePhone } from "@/lib/phone";
import { getMyBookings, requireRole } from "@/lib/portal";
import { ProfileForm } from "../ProfileForm";

export default async function Profile() {
  const { user, supabase } = await requireRole("client");
  const [{ data }, bookings] = await Promise.all([
    supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle(),
    getMyBookings(),
  ]);
  const name = data?.full_name ?? "";
  const phone = normalisePhone(data?.phone ?? "") ?? "";
  const done = [name, phone, user.email].filter(Boolean).length;
  const methods = user.identities?.map((i) => (i.provider === "email" ? "Email and password" : "Google")).join(", ");

  return (
    <>
      <PageTitle kicker="Account" title="Your profile." />
      <div className="mt-8 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <MemberCard name={name} label="Member" facts={[["Since", monthYear(user.created_at)], ["Journeys", bookings.filter((b) => b.status === "completed").length], ["Profile", `${Math.round((done / 3) * 100)}% complete`]]} />
          <h2 className="display-text mt-10 text-2xl">Security</h2>
          <dl className="mt-4 divide-y divide-zinc-200 border-y border-zinc-200 text-sm">
            {[["Email", user.email], ["Sign-in method", methods || "Email and password"]].map(([term, value]) => (
              <div key={term} className="flex flex-wrap justify-between gap-2 py-4">
                <dt className="text-zinc-500">{term}</dt><dd className="break-all">{value}</dd>
              </div>
            ))}
          </dl>
          <Link href="/reset-password" className="mt-4 inline-block border border-black px-5 py-3 text-sm font-semibold hover:bg-black hover:text-white">Change password</Link>
        </div>
        <div>
          <h2 className="display-text text-2xl">Personal details</h2>
          <ProfileForm name={name} phone={phone} />
        </div>
      </div>
    </>
  );
}
