import Link from "next/link";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { getCurrentUser, getRole, homePathFor } from "@/lib/auth/roles";
import { createSessionClient } from "@/lib/supabase-server";

export const metadata = { title: "My account", robots: { index: false } };

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");
  const role = await getRole(user.id);
  if (role !== "client") redirect(homePathFor(role));

  const supabase = await createSessionClient();
  // Picks up bookings made with this email since the last sign-in.
  await supabase.rpc("claim_guest_bookings");
  const { data: bookings, error } = await supabase
    .from("bookings")
    .select("id, reference, travel_date, pickup, destination, status")
    .eq("customer_id", user.id)
    .order("travel_date", { ascending: false });

  return (
    <div className="page-shell py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="display-text text-4xl sm:text-5xl">My account</h1>
        <SignOutButton />
      </div>
      {error ? (
        <p role="alert" className="mt-10 text-red-700">Your bookings couldn’t load. Refresh to try again.</p>
      ) : !bookings.length ? (
        <p className="mt-10">
          No bookings yet. <Link href="/booking" className="underline">Book a journey</Link>
        </p>
      ) : (
        <ul className="mt-10 border-t border-black">
          {bookings.map((b) => (
            <li key={b.id} className="grid gap-2 border-b border-zinc-200 py-5 text-sm md:grid-cols-[9rem_8rem_1fr_7rem]">
              <span className="font-semibold">{b.reference}</span>
              <span>{b.travel_date}</span>
              <span>{b.pickup} to {b.destination}</span>
              <span className="capitalize">{String(b.status).replace("_", " ")}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
