export function SuccessCheck() {
  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 52 52"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="success-check"
    >
      <style>{`
        .success-check circle, .success-check path { stroke-dasharray: 1; stroke-dashoffset: 1; animation: check-draw .6s ease-out forwards; }
        .success-check path { animation-duration: .35s; animation-delay: .5s; }
        @keyframes check-draw { to { stroke-dashoffset: 0; } }
        @media (prefers-reduced-motion: reduce) {
          .success-check circle, .success-check path { animation: none; stroke-dashoffset: 0; }
        }
      `}</style>
      <circle cx="26" cy="26" r="24" pathLength="1" />
      <path d="M15 27l7 7 15-16" pathLength="1" />
    </svg>
  );
}
