import Link from "next/link";
import { requireRole } from "@/lib/portal";

export default async function Profile() {
  const { user, supabase } = await requireRole("driver");
  const { data } = await supabase.from("drivers").select("full_name, phone, active").eq("user_id", user.id).maybeSingle();
  return (
    <>
      <h1 className="display-text text-4xl">Profile</h1>
      <dl className="mt-6 space-y-4">
        {[["Name", data?.full_name], ["Phone", data?.phone], ["Email", user.email], ["Account", data?.active ? "Active" : "Inactive"]].map(([term, value]) => (
          <div key={term}><dt className="text-sm text-zinc-500">{term}</dt><dd className="break-all">{value ?? "Not set"}</dd></div>
        ))}
      </dl>
      <p className="mt-6 text-sm">Ask the Northline team to change these details.</p>
      <Link href="/reset-password" className="mt-4 inline-block text-sm underline">Change password</Link>
    </>
  );
}
