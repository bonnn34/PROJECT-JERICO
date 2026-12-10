import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, Asterisk } from "lucide-react";
import { ProjectGallery } from "@/components/project-gallery";
import { HeroIdentitySwitcher } from "@/components/hero-identity-switcher";
import { ProjectJericoMark } from "@/components/project-jerico-logo";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MeasurementOverlay } from "@/components/measurement-overlay";
import { BuildIntroLoader } from "@/components/build-intro/build-intro-loader";
import { BuildCharacters } from "@/components/build-intro/build-characters";
import { competencies, experience, profile, projects } from "@/data/portfolio";

export function PortfolioHome({ career = false }: { career?: boolean }) {
  const [emailLocalPart, emailDomain] = profile.email.split("@");
  const aboutLead = `I'm ${profile.firstName}, a developer and digital creative balancing how things look with how well they work.`;

  return (
    <><div id="top" data-build-page>
      <SiteHeader />
      <main id="main-content">
        <section className="hero shell" aria-labelledby="hero-title" data-grid-spotlight>
          <div className="hero-role-block">
            <h1 id="hero-title" className="hero-wordmark" data-build="type" data-build-phase="hero" data-build-order="1" aria-label="JERIQON"><BuildCharacters text="JERIQON" /></h1>
            <p className="hero-studio" data-build="studio" data-build-phase="hero" data-build-order="2">Independent design &amp; digital studio<br />by <strong>{profile.name}</strong></p>
            <p className="hero-tagline" data-build="tagline" data-build-phase="hero" data-build-order="3">Creative by design.<br /><span>Intelligent by nature.</span></p>
            <p className="hero-description" data-build="copy" data-build-phase="hero" data-build-order="4">Web development, UI design and workflow automation. Designing for real people &amp; real use.</p>
            <div className="hero-actions" data-career={career} data-build="actions" data-build-phase="hero" data-build-order="5"><Link href="#work" className="button button-dark" data-build-cta>View projects <ArrowDownRight size={18} aria-hidden="true" /></Link><Link href="/resume" className="button button-outline">View résumé <ArrowUpRight size={18} aria-hidden="true" /></Link></div>
            <div className="hero-tags" aria-label="Primary skills" data-build="tags" data-build-phase="hero" data-build-order="4">
              <span>NEXT.JS</span><span>UI DESIGN</span><span>WORKFLOW SYSTEMS</span>
            </div>
          </div>
          <div className="hero-identity-block">
            <div className="hero-person"><span>{profile.name}</span><span className="micro-label">{profile.location} / 2026</span></div>
            <div className="measurement-host portrait-measurement-host">
              <div className="hero-media" data-build="portrait" data-build-phase="hero" data-build-order="7">
                <Image src="/projects/project-jerico-hero.webp" alt="Illustrated portrait of Jerico Ibalin" fill priority quality={82} sizes="(max-width: 800px) calc(100vw - 48px), 42vw" />
                <span className="corner-mark corner-mark-top" aria-hidden="true" /><span className="corner-mark corner-mark-bottom" aria-hidden="true" />
              </div>
              <MeasurementOverlay variant="dimensions" targetSelector=".hero-media" />
            </div>
            <HeroIdentitySwitcher />
          </div>
          <div className="hero-bottom-rail" data-build="rail" data-build-phase="hero" data-build-order="11"><span><i /> BUILT WITH PURPOSE</span><span>WEB / DESIGN / SYSTEMS</span><Link href="#work">Explore the work <ArrowDown size={14} aria-hidden="true" /></Link></div>
        </section>

        <section id="work" className="work-section ruled-section" aria-labelledby="work-heading" data-grid-spotlight>
          <div className="shell">
            <div className="section-masthead" data-build="heading" data-build-phase="work">
              <div><h2 id="work-heading">Selected work<span>.</span></h2></div>
              <div className="section-note"><strong>{String(projects.length).padStart(2, "0")} PROJECTS</strong><p>WEB EXPERIENCES, DIGITAL SYSTEMS,<br />INTERFACE CONCEPTS & PRACTICAL BUILDS.</p></div>
            </div>
            <ProjectGallery />
          </div>
        </section>

        <section id="about" className="about-section ruled-section" aria-labelledby="about-heading" data-grid-spotlight>
          <div className="shell about-layout">
            <div className="about-statement" data-build="heading" data-build-phase="about"><h2 id="about-heading">Designing with intent.<br /><span>Building for use.</span></h2><Link href="/resume" className="pill-link">View résumé <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
            <div className="about-details">
              <div className="about-monogram" data-build="monogram" data-build-phase="about"><ProjectJericoMark construction precision interactive title="Toggle JERIQON precision guides" className="about-brand-mark" /><div className="about-precision-labels" aria-hidden="true"><strong>JQ / 001</strong><span>JERIQON / WEB / DESIGN / SYSTEMS</span></div></div>
              <div className="about-copy"><p className="about-lead" data-build="type" data-build-phase="about" aria-label={aboutLead}><span className="build-sr-only">{aboutLead}</span><BuildCharacters text={aboutLead} /></p><p data-build="copy" data-build-phase="about">My background in technical support, data organization, and administrative workflows taught me to understand the real problem before designing the interface around it.</p><p data-build="copy" data-build-phase="about">I enjoy turning complex information into responsive websites, useful systems, and straightforward digital experiences.</p></div>
              <div className="about-meta-grid" data-build="facts" data-build-phase="about"><div><span>LOCATION</span><strong>{profile.location}</strong></div><div><span>FOCUS</span><strong>Web & digital systems</strong></div><div><span>APPROACH</span><strong>Clear, useful, considered</strong></div><div><span>STATUS</span><strong>Always learning</strong></div></div>
            </div>
          </div>
        </section>

        <section id="expertise" className="expertise-section ruled-section" aria-labelledby="expertise-heading" data-grid-spotlight>
          <div className="shell">
            <div className="section-masthead compact-masthead" data-build="heading" data-build-phase="capabilities"><div><h2 id="expertise-heading">What I bring<span>.</span></h2></div><div className="section-note"><p>A practical toolkit across<br />design, development &amp; support.</p></div></div>
            <div className="expertise-list">
              {competencies.map((competency) => <article className="expertise-item" key={competency.number} data-build="card" data-build-phase="capabilities"><span className="expertise-number">{competency.number}</span><div className="expertise-main"><h3>{competency.title}</h3><p>{competency.summary}</p></div><div className="skill-tags">{competency.items.map((item) => <span key={item}>{item}</span>)}</div><ArrowUpRight className="expertise-arrow" size={22} strokeWidth={1.5} /></article>)}
            </div>
          </div>
        </section>

        <section id="experience" className="experience-section ruled-section" aria-labelledby="experience-heading" data-grid-spotlight>
          <div className="shell experience-layout">
            <div className="experience-title" data-build="heading" data-build-phase="experience"><h2 id="experience-heading">Work &amp;<br /><span>context.</span></h2><p>Hands-on support experience, system thinking, and creative digital projects.</p></div>
            <div className="experience-list">
              {experience.map((item, index) => <article className="experience-entry" key={item.title} data-build="entry" data-build-phase="experience"><div className="exp-index">0{index + 1}</div><div><p className="micro-label">{item.period} / {item.category}</p><h3>{item.title}</h3><p>{item.description}</p></div></article>)}
              <div className="experience-statement" data-build="note" data-build-phase="experience"><Asterisk size={18} /><p>CONTINUOUSLY LEARNING, BUILDING & REFINING.</p><span>ONGOING</span></div>
            </div>
          </div>
        </section>

        <section id="contact" className="contact-section" aria-labelledby="contact-heading">
          <div className="shell">
            <div className="contact-heading-wrap"><h2 id="contact-heading" data-build="type" data-build-phase="contact" aria-label="Let's build something useful."><BuildCharacters text="Let's build" /><br /><span><BuildCharacters text="something useful." /></span></h2><ArrowUpRight size={72} strokeWidth={1.2} aria-hidden="true" data-build="icon" data-build-phase="contact" /></div>
            <div className="contact-rail" data-build="heading" data-build-phase="contact"><span>GET IN TOUCH</span><span>HAVE A PROJECT OR AN IDEA?</span></div>
            <div className="contact-bottom">
              <div className="contact-invitation" data-build="copy" data-build-phase="contact"><p>Good projects start with<br />a clear conversation.</p><a className="button contact-action" href={`mailto:${profile.email}?subject=Let's%20work%20together`}>Start a conversation <ArrowUpRight size={18} aria-hidden="true" /></a></div>
              {profile.email ? <a className="contact-email" href={`mailto:${profile.email}?subject=Let's%20work%20together`} data-build="email" data-build-phase="contact"><span>{emailLocalPart}@<wbr />{emailDomain}</span><ArrowUpRight size={24} aria-hidden="true" /></a> : <span className="contact-pending" data-build="email" data-build-phase="contact">CONTACT DETAILS COMING SOON</span>}
              <div className="socials" data-build="links" data-build-phase="contact">
                {profile.github && <a href={profile.github} target="_blank" rel="noopener noreferrer">GITHUB <ArrowUpRight size={14} aria-hidden="true" /></a>}
                {profile.behance && <a href={profile.behance} target="_blank" rel="noopener noreferrer">BEHANCE <ArrowUpRight size={14} aria-hidden="true" /></a>}
                {profile.facebook && <a href={profile.facebook} target="_blank" rel="noopener noreferrer">FACEBOOK <ArrowUpRight size={14} aria-hidden="true" /></a>}
                {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LINKEDIN <ArrowUpRight size={14} aria-hidden="true" /></a>}
                <Link href="/resume">RESUME <ArrowUpRight size={14} aria-hidden="true" /></Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>{!career && <BuildIntroLoader />}</>
  );
}

