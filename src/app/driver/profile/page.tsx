import Link from "next/link";
import { MemberCard, monthYear } from "@/components/account/MemberCard";
import { PageTitle } from "@/components/account/ui";
import { requireRole } from "@/lib/portal";

export default async function Profile() {
  const { user, supabase } = await requireRole("driver");
  const { data } = await supabase.from("drivers").select("full_name, phone, active, created_at").eq("user_id", user.id).maybeSingle();
  return (
    <>
      <PageTitle kicker="Driver" title="Your profile." />
      <div className="mt-8 grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <MemberCard name={data?.full_name ?? ""} label="Chauffeur" facts={[["Status", data?.active ? "Active" : "Inactive"], ["Since", data ? monthYear(data.created_at) : "Not set"]]} />
        <div>
          <dl className="divide-y divide-zinc-200 border-y border-zinc-200 text-sm">
            {[["Phone", data?.phone ?? "Not set"], ["Email", user.email]].map(([term, value]) => (
              <div key={term} className="flex flex-wrap justify-between gap-2 py-5"><dt className="text-zinc-500">{term}</dt><dd className="break-all">{value}</dd></div>
            ))}
          </dl>
          <p className="mt-5 text-sm text-zinc-500">The Northline team manages these details.</p>
          <Link href="/reset-password" className="mt-4 inline-block border border-black px-5 py-3 text-sm font-semibold hover:bg-black hover:text-white">Change password</Link>
        </div>
      </div>
    </>
  );
}
