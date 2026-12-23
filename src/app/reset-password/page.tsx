import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { getCurrentUser } from "@/lib/auth/roles";
import { updatePassword } from "../login/actions";

export const metadata = { title: "New password", robots: { index: false } };

export default async function ResetPasswordPage() {
  if (!(await getCurrentUser())) redirect("/forgot-password");
  return (
    <AuthShell eyebrow="Password support" title="Choose a new password.">
      <p className="mt-6 max-w-sm text-sm leading-6 text-zinc-600">
        Choose a password that’s at least eight characters long, then save it to
        return to your account.
      </p>
      <AuthForm
        action={updatePassword}
        submit="Save password"
        fields={["new_password"]}
      />
    </AuthShell>
  );
}
