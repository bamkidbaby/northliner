"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  StateScreen,
  stateBtnPrimary,
  stateBtnSecondary,
} from "@/components/ui/StateScreen";
import { SITE } from "@/lib/site";

export default function Error({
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
    <StateScreen
      variant="error"
      status="Delayed"
      title="We’ve hit a detour."
      actions={
        <>
          <button type="button" onClick={reset} className={stateBtnPrimary}>
            Try again
          </button>
          <a href={`tel:${SITE.phone}`} className={stateBtnSecondary}>
            Call {SITE.phoneDisplay}
          </a>
          <Link href="/" className={`${stateBtnSecondary} border-transparent`}>
            Back to home
          </Link>
        </>
      }
      footer={error.digest ? <>Reference: {error.digest}</> : null}
    >
      Something went wrong on our side and this page didn’t load. Try again, or
      call us and we’ll arrange your journey directly.
    </StateScreen>
  );
}
