import { RouteLine } from "@/components/ui/RouteLine";

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="page-shell min-h-[70svh] pt-32 pb-24"
    >
      <div className="max-w-4xl text-[#111111]">
        <RouteLine variant="loading" />
      </div>
      <p className="mt-3 text-sm text-zinc-500">Preparing your journey</p>

      <div aria-hidden="true" className="mt-14 space-y-4">
        <div className="h-3 w-24 animate-pulse bg-zinc-200 motion-reduce:animate-none" />
        <div className="h-12 w-full max-w-2xl animate-pulse bg-zinc-200 motion-reduce:animate-none" />
        <div className="h-12 w-2/3 max-w-lg animate-pulse bg-zinc-200 motion-reduce:animate-none" />
        <div className="h-4 w-full max-w-md animate-pulse bg-zinc-100 motion-reduce:animate-none" />
      </div>
    </div>
  );
}
