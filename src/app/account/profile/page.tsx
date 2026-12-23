import Link from "next/link";
import { normalisePhone } from "@/lib/phone";
import { requireRole } from "@/lib/portal";
import { ProfileForm } from "../ProfileForm";

export default async function Profile() {
  const { user, supabase } = await requireRole("client");
  const { data } = await supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle();
  return (
    <>
      <h1 className="display-text text-4xl">Profile</h1>
      <p className="mt-3 break-all text-sm text-zinc-500">{user.email}</p>
      <ProfileForm name={data?.full_name ?? ""} phone={normalisePhone(data?.phone ?? "") ?? ""} />
      <Link href="/reset-password" className="mt-8 inline-block text-sm underline">Change password</Link>
    </>
  );
}
