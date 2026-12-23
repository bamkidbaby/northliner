import { redirect } from "next/navigation";
import type { Trip } from "@/components/driver/TripCard";
import { getCurrentUser, getRole, homePathFor } from "@/lib/auth/roles";
import { createSessionClient } from "@/lib/supabase-server";

export async function requireRole(role: "client" | "driver") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${role === "client" ? "/account" : "/driver"}`);
  const actual = await getRole(user.id);
  if (actual !== role) redirect(homePathFor(actual));
  return { user, supabase: await createSessionClient() };
}

export async function getMyBookings() {
  const { user, supabase } = await requireRole("client");
  await supabase.rpc("claim_guest_bookings");
  const { data, error } = await supabase
    .from("bookings")
    .select("id, reference, travel_date, travel_time, pickup, destination, passengers, vehicle, status")
    .eq("customer_id", user.id)
    .order("travel_date", { ascending: false });
  if (error) throw new Error("Your bookings couldn’t load.");
  return data;
}

export async function getMyTrips() {
  const { supabase } = await requireRole("driver");
  const { data, error } = await supabase.rpc("driver_trips");
  if (error) throw new Error("Your trips couldn’t load.");
  return (data ?? []) as Trip[];
}
