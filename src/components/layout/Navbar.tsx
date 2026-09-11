"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { navigation } from "@/lib/data";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const onScroll = () => setScrolled(window.scrollY > 24); onScroll(); window.addEventListener("scroll", onScroll); return () => window.removeEventListener("scroll", onScroll); }, []);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);
  const close = () => setOpen(false);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${scrolled || open ? "border-b border-white/10 bg-[#090909]/95 shadow-2xl shadow-black/10 backdrop-blur" : "bg-gradient-to-b from-black/60 to-transparent"}`}>
      <nav aria-label="Main navigation" className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:h-[88px] lg:px-12">
        <Link href="/" className="relative z-10 text-[15px] font-bold tracking-[0.16em] text-white" onClick={close}>NORTHLINE</Link>
        <div className="hidden items-center gap-8 lg:flex">
          {navigation.map((item) => <Link key={item.href} href={item.href} className="text-sm text-white/70 transition-colors hover:text-white">{item.label}</Link>)}
        </div>
        <Link href="/booking" className="hidden border border-white bg-white px-5 py-2.5 text-sm font-semibold text-[#111] transition-colors hover:bg-transparent hover:text-white sm:inline-flex">Book a Journey</Link>
        <button className="relative z-10 grid size-10 place-items-center text-white lg:hidden" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={23} /> : <Menu size={24} />}</button>
      </nav>
      <div className={`overflow-hidden border-t border-white/10 transition-[max-height] duration-500 lg:hidden ${open ? "max-h-[520px]" : "max-h-0"}`}>
        <div className="px-5 py-5 sm:px-8">
          <div className="flex flex-col">{navigation.map((item) => <Link key={item.href} href={item.href} onClick={close} className="border-b border-white/10 py-4 text-lg text-white">{item.label}</Link>)}</div>
          <Link href="/booking" onClick={close} className="mt-6 inline-flex w-full justify-center bg-white px-5 py-3 text-sm font-semibold text-[#111]">Book a Journey</Link>
        </div>
      </div>
    </header>
  );
}
