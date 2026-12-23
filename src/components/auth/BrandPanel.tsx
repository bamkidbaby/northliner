export function BrandPanel() {
  return (
    <aside className="hidden flex-col lg:flex overflow-hidden bg-black px-6 py-6 text-white sm:px-10 lg:h-dvh lg:px-14 lg:py-[min(3.5rem,5dvh)]">
      <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-5 lg:pb-[min(2.25rem,3dvh)]">
        <p className="display-text text-base tracking-[0.2em]">NORTHLINE</p>
        <p className="text-sm text-zinc-500">Lagos, Nigeria</p>
      </div>

      <div className="pt-6 lg:pt-[min(4rem,5dvh)]">
        <p className="eyebrow text-zinc-500">Private travel, properly handled</p>
        <p className="display-text mt-5 text-5xl leading-[0.82] tracking-[-0.08em] sm:text-7xl lg:mt-[min(2.5rem,3dvh)] lg:text-[length:min(10vw,17dvh,9.25rem)]">
          The way
          <br />
          through.
        </p>
      </div>

      {/* The route and footer are left off on phones so the form stays close. */}
      <div className="mt-auto hidden pt-[min(3rem,3dvh)] lg:block">
        <svg viewBox="0 0 820 48" aria-hidden className="-ml-14 w-[calc(100%+1rem)]">
          <path d="M12 40H217L282 8H495L560 40H809" fill="none" stroke="white" strokeOpacity="0.18" />
          {/* The same moving line as the error page (styles in globals.css). */}
          <path d="M12 40H217L282 8H495L560 40H809" pathLength={100} fill="none" stroke="white" strokeWidth="1.5" className="route-draw route-draw-loop" />
          {[217, 282, 495, 560].map((x) => (
            <circle key={x} cx={x} cy={x === 282 || x === 495 ? 8 : 40} r="2" fill="white" fillOpacity="0.35" />
          ))}
          <circle cx="12" cy="40" r="4" fill="white" />
          <circle cx="815" cy="40" r="5" fill="none" stroke="white" strokeOpacity="0.5" />
        </svg>
        <div className="mt-[min(2rem,2dvh)] flex justify-between text-sm text-zinc-500">
          <span>Victoria Island</span>
          <span>Airport</span>
        </div>
        <div className="mt-[min(4rem,5dvh)] flex justify-between gap-6 border-t border-white/15 pt-[min(1.75rem,2.5dvh)] text-sm leading-6 text-zinc-500">
          <p className="max-w-xs">Airport transfers, private journeys and corporate travel.</p>
          <p className="text-right">
            24 / 7<br />Lagos
          </p>
        </div>
      </div>
    </aside>
  );
}
