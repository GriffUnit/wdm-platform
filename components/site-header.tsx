"use client";

import Link from "next/link";
import { BookOpen, ChevronDown, Headphones, HeartHandshake, Menu, Search, Sparkles, UserRound, Video, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const teachingLinks = [
  { label: "Browse all teachings", description: "Explore the complete WDM library", href: "/teachings", icon: Sparkles },
  { label: "Articles", description: "Read Scripture-rich editorial teaching", href: "/read", icon: BookOpen },
  { label: "Videos", description: "Watch sermons, films, and conversations", href: "/watch", icon: Video },
  { label: "Audio", description: "Listen wherever your day takes you", href: "/listen", icon: Headphones },
  { label: "Teaching series", description: "Follow connected discipleship pathways", href: "/series", icon: BookOpen },
  { label: "Topics", description: "Find teaching for where you want to grow", href: "/topics", icon: Sparkles },
  { label: "Authors", description: "Meet WDM teachers and contributors", href: "/authors", icon: UserRound },
];

const directLinks = [
  { label: "Events", href: "/events" },
  { label: "Resources", href: "/resources" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [desktopMenu, setDesktopMenu] = useState<string | null>(null);
  const [mobileGroup, setMobileGroup] = useState<string | null>("Teachings");
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  useEffect(() => {
    const closeMenus = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) setDesktopMenu(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setDesktopMenu(null); setOpen(false); }
    };
    document.addEventListener("pointerdown", closeMenus);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeMenus);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const active = (href: string) => href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header ref={headerRef} className={cn("site-header", scrolled && "site-header--compact")}>
      <div className="utility-ribbon">
        <div className="shell flex h-full items-center justify-between text-[11px] font-semibold">
          <p>Come and grow in the Word.</p>
          <div className="flex items-center gap-5"><Link href="/contact">Prayer & contact</Link><Link href="/about">Our ministry</Link></div>
        </div>
      </div>
      <div className="site-nav-row shell flex items-center justify-between gap-4">
        <Logo className="site-logo--inverse" />
        <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary navigation">
          <Link href="/" className={cn("nav-link", active("/") && "nav-link--active")}>Home</Link>
          <div
            className="nav-group"
            onMouseEnter={() => setDesktopMenu("Teachings")}
            onMouseLeave={() => setDesktopMenu(null)}
            onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setDesktopMenu(null); }}
          >
            <button type="button" className="nav-menu-trigger" aria-expanded={desktopMenu === "Teachings"} aria-haspopup="true" onClick={() => setDesktopMenu("Teachings")} onFocus={() => setDesktopMenu("Teachings")}>Teachings <ChevronDown size={13}/></button>
            {desktopMenu === "Teachings" && <div className="nav-menu-panel nav-menu-panel--mega nav-menu-panel--open grid grid-cols-2">
              {teachingLinks.map(({ label, description, href, icon: Icon }) => (
                <Link key={href} href={href} className="nav-menu-link" onClick={() => setDesktopMenu(null)}>
                  <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-blue-pale text-gold"><Icon size={17}/></span>
                  <span><b className="block text-sm">{label}</b><small className="mt-1 block text-[11px] leading-4 text-muted">{description}</small></span>
                </Link>
              ))}
            </div>}
          </div>
          {directLinks.map((item) => <Link key={item.href} href={item.href} onFocus={() => setDesktopMenu(null)} className={cn("nav-link", active(item.href) && "nav-link--active")}>{item.label}</Link>)}
        </nav>
        <div className="flex items-center gap-1.5">
          <Link href="/search" className="icon-button" aria-label="Search"><Search size={18}/></Link>
          <span className="header-theme-toggle"><ThemeToggle /></span>
          <Link href="/account" className="icon-button account-button" aria-label="Your account"><UserRound size={18}/></Link>
          <Link href="/donate" className="donate-nav"><HeartHandshake size={16}/><span className="donate-nav__label">Donate</span></Link>
          <button type="button" className="icon-button menu-toggle" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"}>{open ? <X size={20}/> : <Menu size={20}/>}</button>
        </div>
      </div>
      <div id="mobile-navigation" className={cn("mobile-menu", open && "mobile-menu--open")} aria-hidden={!open}>
        <nav className="shell grid py-5" aria-label="Mobile navigation">
          <Link href="/" tabIndex={open ? 0 : -1} className="mobile-nav-link" onClick={() => setOpen(false)}>Home</Link>
          <div className="mobile-nav-group">
            <button type="button" tabIndex={open ? 0 : -1} className="mobile-nav-trigger" aria-expanded={mobileGroup === "Teachings"} onClick={() => setMobileGroup(mobileGroup === "Teachings" ? null : "Teachings")}>Teachings <ChevronDown className={cn("transition-transform", mobileGroup === "Teachings" && "rotate-180")} size={17}/></button>
            {mobileGroup === "Teachings" && <div className="mobile-nav-submenu">{teachingLinks.map((item) => <Link key={item.href} href={item.href} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>{item.label}</Link>)}</div>}
          </div>
          {directLinks.map((item) => <Link key={item.href} href={item.href} tabIndex={open ? 0 : -1} className="mobile-nav-link" onClick={() => setOpen(false)}>{item.label}</Link>)}
          <div className="mt-5 grid grid-cols-2 gap-3"><Link href="/account" tabIndex={open ? 0 : -1} className="btn-secondary" onClick={() => setOpen(false)}>Account</Link><Link href="/donate" tabIndex={open ? 0 : -1} className="btn-primary" onClick={() => setOpen(false)}><HeartHandshake size={16}/>Donate</Link></div>
        </nav>
      </div>
    </header>
  );
}
