import { cache } from "react";
import { createSessionClient } from "@/lib/supabase-server";

export type Role = "client" | "driver" | "admin";

/** The verified signed-in user, or null. Cached for one request. */
export const getCurrentUser = cache(async () => {
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
});

/** Role from profiles only, never from user_metadata. */
export const getRole = cache(async (userId: string): Promise<Role> => {
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();
  if (error) console.error("Could not read role:", error.message);
  return (data?.role as Role | undefined) ?? "client";
});

export function homePathFor(role: Role) {
  return { admin: "/admin", driver: "/driver", client: "/account" }[role];
}

/** Accepts `next` only if it is a local path inside the role's own area. */
export function safeNext(next: string, role: Role) {
  const home = homePathFor(role);
  if (!next.startsWith("/") || next.startsWith("//")) return home;
  const url = new URL(next, "http://local.invalid");
  const fits = url.pathname === home || url.pathname.startsWith(`${home}/`);
  return url.origin === "http://local.invalid" && fits
    ? url.pathname + url.search
    : home;
}
