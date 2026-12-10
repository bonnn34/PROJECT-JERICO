import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import "@/components/construction/construction.css";
import "@/components/build-intro/build-intro.css";
import { profile, siteUrl } from "@/data/portfolio";
import { EditorialPointerInteractions } from "@/components/editorial-pointer-interactions";
import { ConstructionPreferences } from "@/components/construction/construction-preferences";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `JERIQON | ${profile.name} — Web Developer & Digital Creative`,
    template: `%s | ${profile.name}`,
  },
  description: profile.introduction,
  alternates: { canonical: "/" },
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "JERIQON",
    locale: "en_PH",
    title: `${profile.name} — Portfolio`,
    description: profile.introduction,
    images: [{ url: "/og-preview.png", width: 1200, height: 630, alt: `${profile.name} portfolio` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} — Portfolio`,
    description: profile.introduction,
    images: ["/og-preview.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
  themeColor: "#f5f2eb",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: siteUrl,
    jobTitle: profile.role,
    email: `mailto:${profile.email}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Tigaon",
      addressRegion: "Camarines Sur",
      addressCountry: "PH",
    },
    sameAs: [profile.github, profile.behance, profile.facebook].filter(Boolean),
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema).replace(/</g, "\\u003c") }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var p=localStorage.getItem('project-jerico-theme');if(p!=='light'&&p!=='dark')p='light';document.documentElement.dataset.theme=p;document.documentElement.dataset.themePreference=p;document.documentElement.style.colorScheme=p;var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=p==='dark'?'#0b0b0b':'#f5f2eb'}catch(e){document.documentElement.dataset.theme='light';document.documentElement.dataset.themePreference='light';document.documentElement.style.colorScheme='light'}`,
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){if(location.pathname!=='/')return;var h=document.documentElement,e=true,s=false;if(matchMedia('(prefers-reduced-motion: reduce)').matches){h.dataset.buildIntro='complete';return}try{e=localStorage.getItem('project-jerico-build-animation')!=='off'}catch(_){}try{s=sessionStorage.getItem('project-jerico-live-build-v2')==='done'}catch(_){}h.dataset.buildRequested=e&&!s?'true':'false';h.dataset.buildIntro=e&&!s?'pending':'complete';setTimeout(function(){if(h.dataset.buildIntro==='pending')h.dataset.buildIntro='complete'},15000)})()`,
          }}
        />
      </head>
      <body>
        <ConstructionPreferences>
          <EditorialPointerInteractions />
          <noscript><style>{".build-controls { display: none; }"}</style></noscript>
          <a className="skip-link" href="#main-content">Skip to content</a>
          <div data-site-content>{children}</div>
        </ConstructionPreferences>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
