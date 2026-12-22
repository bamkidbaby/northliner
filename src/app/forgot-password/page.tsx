import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { requestPasswordReset } from "../login/actions";

export const metadata = { title: "Reset password", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto w-full max-w-sm px-5 py-20">
      <h1 className="display-text text-4xl">Reset password</h1>
      <AuthForm action={requestPasswordReset} submit="Send reset link" fields={["email"]} />
      <Link href="/login" className="mt-6 inline-block text-sm underline">Back to sign in</Link>
    </div>
  );
}
