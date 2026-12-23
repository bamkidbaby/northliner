"use server";

import { after } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { allowSubmission } from "@/lib/rate-limit";

export type EnquiryState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
};

const limits = { name: 200, email: 200, subject: 200, message: 3000 };

const missing: Record<string, string> = {
  name: "Enter your full name.",
  email: "Enter your email address so we can reply.",
  subject: "Add a short subject.",
  message: "Tell us how we can help.",
};

export async function createEnquiry(
  _previous: EnquiryState,
  form: FormData,
): Promise<EnquiryState> {
  const read = (key: string) => String(form.get(key) ?? "").trim();
  const errors: Record<string, string> = {};

  // Honeypot: people never see this field, so only bots fill it.
  if (read("company_url")) return { status: "success" };

  for (const [key, max] of Object.entries(limits)) {
    if (!read(key)) errors[key] = missing[key];
    else if (read(key).length > max)
      errors[key] = `Keep this under ${max} characters.`;
  }
  if (read("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(read("email"))) {
    errors.email = "Enter a valid email address, such as name@example.com.";
  }
  if (Object.keys(errors).length > 0) {
    return { status: "error", errors, message: "Please check the highlighted fields." };
  }

  const enquiry = {
    name: read("name"),
    email: read("email"),
    subject: read("subject"),
    message: read("message"),
  };

  const failed: EnquiryState = {
    status: "error",
    message: "We couldn’t send your message. Please try again.",
  };

  if (!(await allowSubmission("contact"))) {
    return {
      status: "error",
      message: "Too many requests. Please wait 10 minutes or call us.",
    };
  }

  try {
    const { error } = await supabaseAdmin().from("enquiries").insert(enquiry);
    if (error) {
      console.error("Enquiry insert failed:", error.message);
      return failed;
    }
  } catch (error) {
    console.error("Enquiry insert failed:", error);
    return failed;
  }

  // Runs after the response. The enquiry is already saved if this fails.
  after(() => notifyTeam(enquiry));

  return { status: "success" };
}

async function notifyTeam(enquiry: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.BOOKINGS_NOTIFY_EMAIL;
  const from =
    process.env.BOOKINGS_FROM_EMAIL || "Northline <onboarding@resend.dev>";

  if (!apiKey || !to) {
    console.error(
      "Enquiry email skipped: set RESEND_API_KEY and BOOKINGS_NOTIFY_EMAIL",
    );
    return;
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: enquiry.email,
        subject: `New enquiry: ${enquiry.subject.replace(/\s+/g, " ")}`,
        text: `Name: ${enquiry.name}\nEmail: ${enquiry.email}\n\n${enquiry.message}`,
      }),
    });
    if (!response.ok)
      console.error(
        "Enquiry email failed:",
        response.status,
        await response.text(),
      );
  } catch (error) {
    console.error("Enquiry email failed:", error);
  }
}
