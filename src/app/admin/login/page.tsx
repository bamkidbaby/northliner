import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.2fr_1fr]">
      <div className="relative min-h-64 bg-black text-white">
        <Image
          src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1600&q=85"
          alt="Black premium sedan on a city road"
          fill
          priority
          sizes="(min-width: 1024px) 55vw, 100vw"
          className="object-cover grayscale"
        />
        {/* Darker at the top and bottom, where the text sits. */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/30 to-black/85" />
        <div className="relative flex h-full flex-col justify-between gap-12 p-8 lg:p-12">
          <p className="display-text text-lg tracking-[0.2em]">NORTHLINE</p>
          <p className="display-text text-4xl leading-tight lg:text-6xl">
            Every journey,
            <br />
            in hand.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-sm">
          <p className="eyebrow text-zinc-500">Team access</p>
          <h1 className="display-text mt-3 text-4xl">Sign in</h1>
          <LoginForm />
          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 text-sm"
          >
            <ArrowLeft size={16} aria-hidden /> Back to website
          </Link>
        </div>
      </div>
    </div>
  );
}
