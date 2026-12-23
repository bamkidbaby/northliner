import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { requestPasswordReset } from "../login/actions";

export const metadata = { title: "Reset password", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthShell eyebrow="Password support" title="Reset your password.">
      <p className="mt-6 max-w-sm text-sm leading-6 text-zinc-600">
        Enter the email you use for Northline. We’ll send a secure reset link if
        there’s an account for it.
      </p>
      <AuthForm
        action={requestPasswordReset}
        submit="Send reset link"
        fields={["email"]}
      />
      <Link
        href="/login"
        className="mt-7 inline-block text-sm font-medium underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
      >
        Back to sign in
      </Link>
    </AuthShell>
  );
}
