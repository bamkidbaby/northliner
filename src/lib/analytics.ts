declare global {
  interface Window {
    umami?: { track: (event: string) => void };
  }
}

/** Does nothing if Umami isn't loaded. Never pass personal details. */
export function track(
  event: "booking-start" | "booking-complete" | "enquiry-sent",
) {
  window.umami?.track(event);
}
