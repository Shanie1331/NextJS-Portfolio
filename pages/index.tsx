import Head from "next/head";
import { useCallback, useState } from "react";
import Hero from "../components/Hero";
import Nav from "../components/Nav";
import PerfDock from "../components/PerfDock";
import PerfLab from "../components/PerfLab";
import QuickView from "../components/QuickView";
import useSpotlight from "../components/useSpotlight";
import { Approach, Contact, Experience, Stack, Work } from "../components/Sections";
import { site } from "../content";

const ogImage = `${site.url}/api/og`;

const personSchema = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
  url: site.url,
  email: `mailto:${site.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
  sameAs: Object.values(site.links),
  knowsAbout: ["React Native", "Expo", "React", "Next.js", "Node.js", "TypeScript", "PostgreSQL", "Mobile architecture"],
};

export default function Home() {
  const [quickOpen, setQuickOpen] = useState(false);
  const closeQuick = useCallback(() => setQuickOpen(false), []);
  useSpotlight();

  return (
    <>
      <Head>
        <title>{site.title}</title>
        <meta name="description" content={site.description} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="canonical" href={site.url} />
        <link rel="preload" as="image" href="/media/phone-demo-poster.webp" type="image/webp" />

        <meta property="og:type" content="website" />
        <meta property="og:url" content={site.url} />
        <meta property="og:title" content={site.title} />
        <meta property="og:description" content={site.description} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={site.title} />
        <meta name="twitter:description" content={site.description} />
        <meta name="twitter:image" content={ogImage} />

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
      </Head>

      <a
        href="#work"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:text-ink"
      >
        Skip to work
      </a>

      <Nav onQuickView={() => setQuickOpen(true)} />
      <main>
        <Hero />
        <Work />
        <PerfLab />
        <Approach />
        <Experience />
        <Stack />
        <Contact />
      </main>
      <PerfDock />
      <QuickView open={quickOpen} onClose={closeQuick} />
    </>
  );
}
