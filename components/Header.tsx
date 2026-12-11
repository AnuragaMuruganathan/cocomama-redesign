"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV, WA_AIRPORT, wa } from "@/lib/site";
import { WhatsApp } from "./Icons";

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = NAV.map((n) => (
    <Link prefetch={false} key={n.href} href={n.href} aria-current={path === n.href ? "page" : undefined} onClick={() => setOpen(false)}>
      {n.label}
    </Link>
  ));
  const book = (
    <a className="btn header__cta" href={wa(WA_AIRPORT, "Hi Cocomama, I’d like to book a treatment.")} target="_blank" rel="noopener noreferrer">
      <WhatsApp /> Book now
    </a>
  );

  return (
    <header className="header">
      <Link prefetch={false} href="/" className="header__logo" aria-label="Cocomama home">
        <img src="/img/logo.webp" alt="Cocomama" width={576} height={141} />
      </Link>
      <nav className="nav" aria-label="Main">{links}</nav>
      {book}
      <button className="burger" aria-label="Menu" aria-expanded={open} aria-controls="mnav" onClick={() => setOpen((o) => !o)}>
        <span /><span /><span />
      </button>
      <nav id="mnav" className="mnav" aria-label="Mobile" hidden={!open}>
        {links}
        <a className="btn" href={wa(WA_AIRPORT, "Hi Cocomama, I’d like to book a treatment.")} target="_blank" rel="noopener noreferrer">
          <WhatsApp /> Book now
        </a>
      </nav>
    </header>
  );
}
