/**
 * Northline's route line: a path with a vehicle dot travelling along it.
 * Colour comes from the parent's text colour (currentColor).
 *
 *  loading : dot drives the full route on a loop
 *  error   : dot is stopped by a break in the route (a "detour")
 *  lost    : dot reaches a dead end, the destination doesn't exist
 *
 * Motion respects prefers-reduced-motion (see globals.css).
 */
type Variant = "loading" | "error" | "lost";

const FULL = "M8 80 H260 L340 40 H600 L680 80 H992";
const EASE = ".6 0 .3 1";

const CONFIG = {
  loading: { solid: FULL, ghost: null, end: [992, 80] },
  error: {
    solid: "M8 80 H260 L340 40 H470",
    ghost: "M498 40 H600 L680 80 H992",
    end: [470, 40],
  },
  lost: {
    solid: "M8 80 H260 L340 40 H600",
    ghost: "M624 40 H720",
    end: [600, 40],
  },
} as const;

const NODES: [number, number][] = [
  [260, 80],
  [340, 40],
  [600, 40],
  [680, 80],
];

export function RouteLine({
  variant,
  className = "",
}: {
  variant: Variant;
  className?: string;
}) {
  const { solid, ghost, end } = CONFIG[variant];
  const loop = variant === "loading";

  return (
    <svg
      viewBox="0 0 1000 120"
      className={`block h-auto w-full ${className}`}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      {/* Faint full route and its stops */}
      <path d={FULL} stroke="currentColor" strokeOpacity=".14" strokeWidth="1.5" />
      {NODES.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.5" fill="currentColor" fillOpacity=".3" />
      ))}
      <circle cx="8" cy="80" r="4" fill="currentColor" />
      <circle cx="992" cy="80" r="6" stroke="currentColor" strokeOpacity=".5" strokeWidth="1.5" />

      {/* Unfinished remainder */}
      {ghost ? (
        <path
          d={ghost}
          stroke="currentColor"
          strokeOpacity=".35"
          strokeWidth="1.5"
          strokeDasharray="3 7"
          strokeLinecap="round"
          className="route-appear"
        />
      ) : null}

      {/* Travelled route */}
      <path
        d={solid}
        pathLength={100}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        className={loop ? "route-draw route-draw-loop" : "route-draw"}
      />

      {/* The vehicle */}
      <g className="route-motion">
        <circle r="13" fill="currentColor" fillOpacity=".14" />
        <circle r="5" fill="currentColor" />
        {loop ? (
          <animateMotion
            path={solid}
            dur="3.6s"
            repeatCount="indefinite"
            calcMode="spline"
            keyPoints="0;1;1"
            keyTimes="0;0.8;1"
            keySplines={`${EASE};0 0 1 1`}
          />
        ) : (
          <animateMotion
            path={solid}
            dur="1.8s"
            repeatCount="1"
            fill="freeze"
            calcMode="spline"
            keyPoints="0;1"
            keyTimes="0;1"
            keySplines={EASE}
          />
        )}
      </g>
      <circle className="route-static" cx={end[0]} cy={end[1]} r="5" fill="currentColor" />

      {/* Where the journey stops */}
      {variant === "error" ? (
        <g className="route-appear" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M479 33 L493 47" />
          <path d="M493 33 L479 47" />
        </g>
      ) : null}
      {variant === "lost" ? (
        <circle
          className="route-ring"
          cx="600"
          cy="40"
          r="6"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      ) : null}
    </svg>
  );
}
