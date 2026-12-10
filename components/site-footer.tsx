import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { ProjectJericoWordmark } from "@/components/project-jerico-logo";
import { profile } from "@/data/portfolio";

export function SiteFooter() {
  return <footer className="site-footer" data-build="footer" data-build-phase="contact"><div className="shell footer-main"><div className="footer-brand-group"><Link href="/" className="footer-brand" aria-label="JERIQON, home"><ProjectJericoWordmark className="footer-brand-lockup" /></Link><p className="footer-credit">Designed &amp; Developed by Jerico Ibalin</p></div><p>INDEPENDENT PORTFOLIO<br />DESIGN / DEVELOPMENT / SYSTEMS</p><nav aria-label="Footer navigation"><Link href="/">HOME</Link><Link href="/#work">WORK</Link><Link href="/resume">RESUME</Link><a href="#top">TOP <ArrowUp size={14} aria-hidden="true" /></a></nav></div><div className="shell footer-bottom"><span>© {new Date().getFullYear()} {profile.name.toUpperCase()}</span><span>BUILT WITH PURPOSE / PHILIPPINES</span></div></footer>;
}
