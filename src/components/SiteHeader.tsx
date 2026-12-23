"use client";
import Link from "next/link";
import { useState } from "react";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="container nav">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark">scooos<span>.</span>perspective</span>
          <span className="brand-sub">a place for unspoken feelings</span>
        </Link>
        <button className="mobile-toggle" onClick={() => setOpen((v) => !v)} aria-label="Menu" aria-expanded={open}>
          {open ? "Close" : "Menu"}
        </button>
        <nav className={`nav-links ${open ? "open" : ""}`}>
          <a href="/#how" onClick={() => setOpen(false)}>How it works</a>
          <a href="/#stories" onClick={() => setOpen(false)}>Stories</a>
          <a href="/#share" className="nav-cta" onClick={() => setOpen(false)}>Share your story</a>
        </nav>
      </div>
    </header>
  );
}
