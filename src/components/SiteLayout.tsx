import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useState } from "react";
import { LOGO_IMG } from "@/lib/fleet";
import { ChatWidget } from "@/components/ChatWidget";
import { COMPANY, SOCIALS, TAGLINE } from "@/lib/company";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/booking", label: "Booking" },
  { to: "/track", label: "Track" },
  { to: "/investor", label: "Investor" },
  { to: "/contact", label: "Contact us" },
] as const;

// Only these show on mobile top bar
const MOBILE_TOP = [
  { to: "/", label: "Home" },
  { to: "/booking", label: "Booking" },
  { to: "/track", label: "Track" },
];

// Only these show inside hamburger menu on mobile
const MOBILE_MENU = [
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/investor", label: "Investor" },
  { to: "/contact", label: "Contact us" },
];

export function SiteLayout({ children }: { children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="flex min-h-screen flex-col font-sans">
      <div className="hidden bg-primary text-xs text-primary-foreground md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-2">
          <span className="opacity-85">{TAGLINE}</span>
          <span className="opacity-85">{COMPANY.phoneDisplay} · {COMPANY.email}</span>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b bg-card/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-nowrap items-center justify-between gap-2 px-4 py-3 md:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2 md:gap-3">
            <img src={LOGO_IMG} alt="FASWA logo" className="h-10 w-10 rounded-md object-contain md:h-16 md:w-16" />
            <span className="leading-tight">
              <span className="block font-display text-4xl leading-none tracking-wide text-primary md:text-7xl">FASWA</span>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground md:text-sm">Transport and Logistics Ltd</span>
            </span>
          </Link>

          {/* DESKTOP MENU - shows all links, hidden on mobile */}
          <nav className="hidden items-center gap-1 text-sm font-semibold md:flex">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: true }}
                className="rounded-md px-3 py-2 text-foreground hover:bg-secondary"
                activeProps={{ className: "bg-primary text-primary-foreground hover:bg-primary" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          {/* MOBILE MENU - only Home, Booking, Track + hamburger */}
          <div className="flex items-center gap-1 md:hidden">
            {MOBILE_TOP.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                activeOptions={{ exact: true }}
                className="rounded-md px-2 py-2 text-[13px] font-semibold text-foreground hover:bg-secondary"
                activeProps={{ className: "bg-primary text-primary-foreground hover:bg-primary" }}
              >
                {n.label}
              </Link>
            ))}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="rounded-md px-2 py-2 text-xl font-bold text-foreground hover:bg-secondary"
              aria-label="Open menu"
            >
              ☰
            </button>
          </div>
        </div>

        {/* MOBILE DROPDOWN - shows when hamburger is tapped */}
        {menuOpen && (
          <div className="border-t bg-card px-4 py-2 md:hidden">
            {MOBILE_MENU.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setMenuOpen(false)}
                className="block rounded-md px-3 py-3 text-sm font-semibold text-foreground hover:bg-secondary"
              >
                {n.label}
              </Link>
            ))}
          </div>
        )}
      </header>
      <main className="flex-1">{children}</main>
      <footer className="bg-primary text-sm text-primary-foreground">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <img src={LOGO_IMG} alt="" className="h-12 w-12 rounded-md bg-card object-contain" />
              <span className="font-display text-3xl font-bold md:text-4xl">FASWA</span>
            </div>
            <p className="mt-4 opacity-80">{TAGLINE}</p>
          </div>
          <div>
            <p className="font-display">Pages</p>
            <ul className="mt-3 space-y-2 opacity-85">
              {NAV.map((n) => <li key={n.to}><Link to={n.to} className="hover:underline">{n.label}</Link></li>)}
            </ul>
          </div>
          <div>
            <p className="font-display">Follow us</p>
            <ul className="mt-3 grid grid-cols-2 gap-2 opacity-85">
              {SOCIALS.map((s) => <li key={s.key}><a href={s.href} target="_blank" rel="noreferrer" className="hover:underline">{s.label}</a></li>)}
            </ul>
          </div>
        </div>
        <div className="border-t border-primary-foreground/15">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 px-6 py-5 opacity-75">
            <p>© {new Date().getFullYear()} {COMPANY.name}</p>
          </div>
        </div>
      </footer>
      <ChatWidget />
    </div>
  );
}

export function PageHero({ eyebrow, title, text, image }: { eyebrow: string; title: string; text: string; image?: string }) {
  return (
    <section className="relative overflow-hidden bg-primary text-on-dark">
      {image && <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />}
      {image && <div className="absolute inset-0 bg-hero-overlay" />}
      <div className="relative mx-auto max-w-6xl px-6 py-32 md:py-44">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-accent">{eyebrow}</p>
        <h1 className="mt-3 max-w-2xl font-display text-4xl md:text-5xl">{title}</h1>
        <p className="mt-4 max-w-xl opacity-90">{text}</p>
      </div>
    </section>
  );
}
