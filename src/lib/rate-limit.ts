import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase-admin";

/** Allows 5 submissions per form, per IP address, every 10 minutes. */
export async function allowSubmission(form: "booking" | "contact") {
  try {
    const ip =
      (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ||
      "unknown";
    // The IP address is stored only as a salted hash.
    const hash = createHash("sha256")
      .update(`${process.env.SUPABASE_SECRET_KEY}:${ip}`)
      .digest("hex");

    const { data, error } = await supabaseAdmin().rpc("check_rate_limit", {
      p_key: `${form}:${hash}`,
      p_limit: 5,
      p_window_seconds: 600,
    });
    if (error) throw new Error(error.message);
    return data !== false;
  } catch (error) {
    // Don't lose real customers if the limiter itself breaks.
    console.error("Rate limit check failed:", error);
    return true;
  }
}
