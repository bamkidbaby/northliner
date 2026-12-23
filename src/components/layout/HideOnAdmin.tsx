"use client";

import { usePathname } from "next/navigation";

export function HideOnAdmin({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const bare = [
    "/admin",
    "/account",
    "/driver",
    "/login",
    "/forgot-password",
    "/reset-password",
  ];
  return bare.some((p) => path === p || path.startsWith(`${p}/`))
    ? null
    : children;
}
