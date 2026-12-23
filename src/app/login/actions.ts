"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUser, getRole, homePathFor, safeNext } from "@/lib/auth/roles";
import { normalisePhone } from "@/lib/phone";
import { createSessionClient } from "@/lib/supabase-server";

export type AuthState = { error?: string; message?: string };

const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const password = (form: FormData) => String(form.get("password") ?? "");

async function callbackUrl(next?: string) {
  const origin = (await headers()).get("origin");
  return `${origin}/auth/callback${next ? `?next=${next}` : ""}`;
}

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: field(form, "email"),
    password: password(form),
  });
  if (error) {
    return { error: "Sign-in failed. Check your email and password, and that you’ve confirmed your email." };
  }
  const { error: claim } = await supabase.rpc("claim_guest_bookings");
  if (claim) console.error("claim_guest_bookings:", claim.message);
  redirect(safeNext(field(form, "next"), await getRole(data.user.id)));
}

export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  const full_name = field(form, "full_name");
  const phone = normalisePhone(field(form, "phone"));
  const email = field(form, "email");
  if (!full_name) return { error: "Enter your full name." };
  if (!phone) return { error: "Enter a valid phone number." };
  if (!email) return { error: "Enter your email address." };
  if (password(form).length < 8) return { error: "Use a password of at least 8 characters." };

  const supabase = await createSessionClient();
  // Only name and phone are sent. A role can never come from this form.
  const { error } = await supabase.auth.signUp({
    email,
    password: password(form),
    options: { data: { full_name, phone }, emailRedirectTo: await callbackUrl() },
  });
  if (error) {
    console.error("Sign-up:", error.code);
    if (error.code === "weak_password") {
      return { error: "That password is too weak. Try a longer one with letters and numbers." };
    }
    if (error.code?.startsWith("over_")) {
      return { error: "Too many attempts. Please wait a while and try again." };
    }
    return { error: "We couldn’t create the account right now. Please try again shortly." };
  }
  return { message: "Check your email for a link to confirm your account. If you already have one, sign in instead." };
}

export async function requestPasswordReset(_: AuthState, form: FormData): Promise<AuthState> {
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.resetPasswordForEmail(field(form, "email"), {
    redirectTo: await callbackUrl("/reset-password"),
  });
  if (error) console.error("Password reset:", error.code);
  return { message: "If that email has an account, a reset link is on its way." };
}

export async function updatePassword(_: AuthState, form: FormData): Promise<AuthState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Your reset link has expired. Request a new one." };
  if (password(form).length < 8) return { error: "Use a password of at least 8 characters." };
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.updateUser({ password: password(form) });
  if (error) return { error: "Password not changed. Use one you haven’t used before." };
  redirect(homePathFor(await getRole(user.id)));
}

export async function signInWithGoogle() {
  const supabase = await createSessionClient();
  const redirectTo = await callbackUrl();
  console.log("Google sign-in returns to:", redirectTo);
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo },
  });
  if (error || !data.url) {
    console.error("Google sign-in didn’t start:", error?.message);
    redirect("/login?link=google");
  }
  redirect(data.url);
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/login");
}
