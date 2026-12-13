"use client";

import { useEffect } from "react";

// Replaces the root layout when it fails, so it renders its own <html>/<body>
// and cannot rely on Tailwind or globals.css. Styles are inline on purpose.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100svh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 clamp(1.25rem, 5vw, 3rem)",
          background: "#111111",
          color: "#ffffff",
          fontFamily:
            "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: ".68rem",
            fontWeight: 700,
            letterSpacing: ".16em",
            textTransform: "uppercase",
            color: "#a1a1aa",
          }}
        >
          Northline
        </p>
        <h1
          style={{
            margin: "1.25rem 0 0",
            maxWidth: "14ch",
            fontSize: "clamp(2.5rem, 8vw, 4.5rem)",
            lineHeight: 1.02,
            letterSpacing: "-0.03em",
            fontWeight: 650,
          }}
        >
          We’ve hit a detour.
        </h1>
        <p style={{ maxWidth: 420, color: "#a1a1aa", lineHeight: 1.6, marginTop: "1.5rem" }}>
          Something went wrong and the site couldn’t load. Try again, or call
          +234 809 000 2400 and we’ll arrange your journey directly.
        </p>

        <svg
          viewBox="0 0 1000 120"
          aria-hidden="true"
          style={{ width: "100%", maxWidth: 896, height: "auto", margin: "3rem 0 2rem" }}
          fill="none"
        >
          <path d="M8 80 H260 L340 40 H600 L680 80 H992" stroke="#fff" strokeOpacity=".14" strokeWidth="1.5" />
          <path d="M8 80 H260 L340 40 H470" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
          <path d="M498 40 H600 L680 80 H992" stroke="#fff" strokeOpacity=".35" strokeWidth="1.5" strokeDasharray="3 7" strokeLinecap="round" />
          <circle cx="8" cy="80" r="4" fill="#fff" />
          <circle cx="470" cy="40" r="5" fill="#fff" />
          <circle cx="992" cy="80" r="6" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
          <path d="M479 33 L493 47 M493 33 L479 47" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
        </svg>

        <div>
          <button
            type="button"
            onClick={reset}
            style={{
              background: "#fff",
              color: "#111",
              border: 0,
              padding: "0.875rem 1.75rem",
              fontSize: ".875rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
