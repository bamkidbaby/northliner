import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { getCurrentUser, getRole, homePathFor } from "@/lib/auth/roles";

export const metadata = { title: "My trips", robots: { index: false } };

export default async function DriverPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/driver");
  const role = await getRole(user.id);
  if (role !== "driver") redirect(homePathFor(role));

  return (
    <div className="page-shell space-y-6 py-16">
      <h1 className="display-text text-4xl">My trips</h1>
      <p>Your assigned trips will appear here soon.</p>
      <SignOutButton />
    </div>
  );
}
