import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/AuthForm";
import { getCurrentUser } from "@/lib/auth/roles";
import { updatePassword } from "../login/actions";

export const metadata = { title: "New password", robots: { index: false } };

export default async function ResetPasswordPage() {
  if (!(await getCurrentUser())) redirect("/forgot-password");
  return (
    <div className="mx-auto w-full max-w-sm px-5 py-20">
      <h1 className="display-text text-4xl">Choose a new password</h1>
      <AuthForm action={updatePassword} submit="Save password" fields={["new_password"]} />
    </div>
  );
}
