import type { ReactNode } from "react";
import { RouteLine } from "@/components/ui/RouteLine";

export const stateBtnPrimary =
  "inline-flex items-center justify-center bg-white px-7 py-3.5 text-sm font-semibold text-[#111111] transition hover:bg-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export const stateBtnSecondary =
  "inline-flex items-center justify-center border border-white/30 px-7 py-3.5 text-sm font-semibold text-white transition hover:border-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export function StateScreen({
  variant,
  status,
  title,
  children,
  actions,
  footer,
}: {
  variant: "error" | "lost";
  status: string;
  title: string;
  children: ReactNode;
  actions: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="bg-[#111111] text-white">
      <div className="page-shell flex min-h-[88svh] flex-col justify-center pt-32 pb-16">
        <p className="eyebrow text-zinc-400">{status}</p>
        <h1 className="display-text mt-5 max-w-3xl text-5xl leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
          {title}
        </h1>
        <p className="mt-6 max-w-md text-base leading-relaxed text-zinc-400">
          {children}
        </p>

        <RouteLine variant={variant} className="mt-14 max-w-4xl sm:mt-20" />

        <div className="mt-10 flex flex-wrap gap-3">{actions}</div>
        {footer ? <div className="mt-10 text-sm text-zinc-500">{footer}</div> : null}
      </div>
    </section>
  );
}
