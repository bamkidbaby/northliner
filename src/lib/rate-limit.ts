import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase-admin";

type RequestLimit = {
  /** Name of the thing being limited, e.g. "geocode". */
  scope: string;
  /** Maximum requests allowed in the window. */
  limit: number;
  windowSeconds: number;
  /** Count every visitor together instead of per IP address. */
  global?: boolean;
};

/** Generic limiter. Per IP address by default, or one shared bucket if `global`. */
export async function allowRequest({
  scope,
  limit,
  windowSeconds,
  global = false,
}: RequestLimit) {
  try {
    let key = `${scope}:global`;
    if (!global) {
      const ip =
        (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ||
        "unknown";
      // The IP address is stored only as a salted hash.
      const hash = createHash("sha256")
        .update(`${process.env.SUPABASE_SECRET_KEY}:${ip}`)
        .digest("hex");
      key = `${scope}:${hash}`;
    }

    const { data, error } = await supabaseAdmin().rpc("check_rate_limit", {
      p_key: key,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    if (error) throw new Error(error.message);
    return data !== false;
  } catch (error) {
    // Don't lose real customers if the limiter itself breaks.
    console.error("Rate limit check failed:", error);
    return true;
  }
}

/** Allows 5 submissions per form, per IP address, every 10 minutes. */
export async function allowSubmission(form: "booking" | "contact") {
  return allowRequest({ scope: form, limit: 5, windowSeconds: 600 });
}
