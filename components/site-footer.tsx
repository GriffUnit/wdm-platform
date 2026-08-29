import Link from "next/link";
import { ArrowUpRight, Camera, HeartHandshake, Play, UsersRound } from "lucide-react";
import { Logo } from "@/components/logo";
import { NewsletterForm } from "@/components/newsletter-form";
import { siteConfig } from "@/lib/site";

const teachingLinks = [
  ["All teachings", "/teachings"], ["Articles", "/read"], ["Video", "/watch"], ["Audio", "/listen"], ["Series", "/series"], ["Topics", "/topics"], ["Authors", "/authors"],
];
const ministryLinks = [["Events", "/events"], ["Resources", "/resources"], ["About WDM", "/about"], ["Contact", "/contact"], ["Donate", "/donate"]];

export function SiteFooter() {
  const socialLinks = [
    { label: "Instagram", href: siteConfig.social.instagram, icon: Camera },
    { label: "YouTube", href: siteConfig.social.youtube, icon: Play },
    { label: "Facebook", href: siteConfig.social.facebook, icon: UsersRound },
  ].filter((item) => item.href);

  return (
    <footer className="site-footer bg-navy text-white">
      <div className="border-b border-white/12">
        <div className="shell grid gap-6 py-10 lg:grid-cols-[.75fr_1.25fr] lg:items-center">
          <div><p className="eyebrow text-[#9dc9ff]">Stay rooted</p><h2 className="mt-2 font-display text-3xl font-semibold">Receive the WDM letter.</h2><p className="mt-2 text-sm text-white/65">One thoughtful email with teaching and Scripture for the week.</p></div>
          <NewsletterForm compact/>
        </div>
      </div>
      <div className="shell grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.35fr_.75fr_.65fr_.8fr] lg:py-16">
        <div>
          <Logo className="site-logo--inverse"/>
          <p className="mt-6 max-w-sm text-sm leading-7 text-white/65">{siteConfig.description}</p>
          <Link href="/donate" className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#a9d0ff]"><HeartHandshake size={17}/>Support the ministry</Link>
        </div>
        <div><p className="footer-heading text-[#9dc9ff]">Teachings</p><div className="mt-4 grid gap-2.5 text-sm">{teachingLinks.map(([label, href]) => <Link key={href} href={href} className="footer-link text-white/64">{label}</Link>)}</div></div>
        <div><p className="footer-heading text-[#9dc9ff]">Ministry</p><div className="mt-4 grid gap-2.5 text-sm">{ministryLinks.map(([label, href]) => <Link key={href} href={href} className="footer-link text-white/64">{label}</Link>)}</div></div>
        <div>
          <p className="footer-heading text-[#9dc9ff]">Connect</p>
          <a href={`mailto:${siteConfig.email}`} className="mt-4 flex items-center gap-1 text-sm font-semibold">{siteConfig.email}<ArrowUpRight size={14}/></a>
          <p className="mt-3 text-xs leading-6 text-white/55">{siteConfig.address}</p>
          {socialLinks.length > 0 && <div className="mt-5 flex gap-2">{socialLinks.map(({ label, href, icon: Icon }) => <a key={label} href={href} target="_blank" rel="noreferrer" className="icon-button" aria-label={label}><Icon size={17}/></a>)}</div>}
        </div>
      </div>
      <div className="border-t border-white/12">
        <div className="shell flex flex-col gap-3 py-5 text-[11px] text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} WDM — Word Discipleship Movement</p>
          <div className="flex flex-wrap gap-5"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/contact">Contact</Link><Link href="/admin">Admin</Link></div>
        </div>
      </div>
    </footer>
  );
}
