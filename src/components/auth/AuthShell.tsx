import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { RouteLine } from "@/components/ui/RouteLine";

export function AuthShell({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="auth-terminal min-h-screen bg-black text-white lg:grid lg:h-svh lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_minmax(30rem,36.5rem)] lg:overflow-hidden">
      <section className="auth-route-board relative hidden overflow-hidden border-r border-white/15 p-8 lg:flex lg:min-h-0 lg:flex-col lg:justify-between lg:p-12">
        <div className="flex items-center justify-between border-b border-white/20 pb-5">
          <Link
            href="/"
            className="display-text text-sm tracking-[.2em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-4 focus-visible:ring-offset-black"
          >
            NORTHLINE
          </Link>
          <p className="text-xs text-white/55">Lagos, Nigeria</p>
        </div>
        <div className="relative z-10 max-w-3xl">
          <p className="eyebrow text-white/50">
            Private travel, properly handled
          </p>
          <h2 className="display-text mt-7 text-[clamp(4.5rem,10vw,10rem)] leading-[.77] tracking-[-.1em]">
            The way
            <br />
            through.
          </h2>
        </div>
        <div className="relative z-10">
          <RouteLine
            variant="loading"
            className="w-[118%] -translate-x-[8%] text-white"
          />
          <div className="mt-2 flex justify-between text-xs text-white/55">
            <span>Victoria Island</span>
            <span>Airport</span>
          </div>
        </div>
        <div className="relative z-10 flex items-end justify-between border-t border-white/20 pt-5 text-xs text-white/55">
          <p className="max-w-56 leading-5">
            Airport transfers, private journeys and corporate travel.
          </p>
          <p className="text-right leading-5">
            24 / 7<br />
            Lagos
          </p>
        </div>
      </section>

      <section className="auth-scroll-panel relative flex min-h-screen flex-col bg-white text-black lg:min-h-0 lg:overflow-y-auto">
        <header className="flex items-center justify-between px-5 py-5 sm:px-8 lg:px-9 lg:py-8">
          <Link
            href="/"
            className="display-text text-xs tracking-[.2em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-4"
          >
            NORTHLINE
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-600 underline-offset-4 hover:text-black hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-4"
          >
            Return to website <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </header>
        <div className="auth-terminal-form mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 pb-12 pt-8 sm:px-8 lg:px-9 lg:py-8">
          <p className="eyebrow text-zinc-500">{eyebrow}</p>
          <h1 className="display-text mt-4 whitespace-pre-line text-5xl leading-[.83] tracking-[-.05em] sm:text-6xl">
            {title}
          </h1>
          {children}
        </div>
        <div className="border-t border-zinc-200 px-5 py-4 text-xs leading-5 text-zinc-500 sm:px-8 lg:hidden">
          <span className="font-semibold text-black">Northline</span> — airport,
          private and corporate travel in Lagos.
        </div>
      </section>
    </main>
  );
}
