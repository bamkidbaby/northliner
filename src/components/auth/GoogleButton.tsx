"use client";

import Image from "next/image";
import { useFormStatus } from "react-dom";
import { signInWithGoogle } from "@/app/login/actions";

function Button({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className="flex w-full items-center justify-center gap-3 border border-zinc-300 px-5 py-4 text-sm font-semibold hover:border-black disabled:opacity-50">
      {/* Google’s own logo file, saved as public/google-g.png */}
      <Image src="/google-g.png" alt="" width={20} height={20} />
      {pending ? "Opening Google…" : label}
    </button>
  );
}

export function GoogleButton({ label }: { label: string }) {
  return (
    <form action={signInWithGoogle} className="mt-3">
      <Button label={label} />
    </form>
  );
}
