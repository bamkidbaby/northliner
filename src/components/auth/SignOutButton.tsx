import { LogOut } from "lucide-react";
import { signOut } from "@/app/login/actions";

export function SignOutButton() {
  return (
    <form action={signOut}>
      <button className="flex items-center gap-2 border border-black px-4 py-3 text-sm font-semibold hover:bg-black hover:text-white">
        <LogOut size={16} aria-hidden /> Sign out
      </button>
    </form>
  );
}
