import { NextResponse, type NextRequest } from "next/server";
import { getRole, homePathFor } from "@/lib/auth/roles";
import { createSessionClient } from "@/lib/supabase-server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const go = (path: string) => NextResponse.redirect(new URL(path, request.url));

  if (searchParams.get("error") === "access_denied") return go("/login?link=google");
  if (!code) {
    console.error("Auth callback without a code:", searchParams.get("error_code"), searchParams.get("error_description"));
    return go("/login?link=failed");
  }
  const supabase = await createSessionClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("Code exchange failed:", error.code, error.message);
    return go(`/login?link=failed&reason=${encodeURIComponent(error.code ?? "exchange_failed")}`);
  }

  const { error: claim } = await supabase.rpc("claim_guest_bookings");
  if (claim) console.error("claim_guest_bookings:", claim.message);

  if (searchParams.get("next") === "/reset-password") return go("/reset-password");
  return go(homePathFor(await getRole(data.user.id)));
}
