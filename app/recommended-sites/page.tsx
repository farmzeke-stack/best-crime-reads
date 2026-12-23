import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { recommendedSitesJsonLd } from "@/lib/jsonld";
import {
  RECOMMENDED_SITES_DESCRIPTION,
  RECOMMENDED_SITES_PATH,
  RECOMMENDED_SITES_TITLE,
  recommendedSites,
} from "@/lib/recommended-sites";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: RECOMMENDED_SITES_TITLE,
  description: RECOMMENDED_SITES_DESCRIPTION,
  alternates: { canonical: RECOMMENDED_SITES_PATH },
  openGraph: {
    title: RECOMMENDED_SITES_TITLE,
    description: RECOMMENDED_SITES_DESCRIPTION,
    type: "website",
    url: RECOMMENDED_SITES_PATH,
    siteName: SITE_NAME,
    locale: "en_US",
  },
};

export default function RecommendedSitesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(recommendedSitesJsonLd(recommendedSites)) }}
      />
      <SiteHeader />
      <main className="shelf-canvas">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <p className="text-gold text-xs font-semibold uppercase tracking-widest mb-2">{SITE_NAME}</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-walnut">Recommended Crime Sites</h1>
          <p className="mt-4 text-base text-espresso/80 leading-relaxed">
            These crime, mystery, and detective websites are useful companions for readers who want reviews, genre news,
            series guides, and notes on classic as well as contemporary crime fiction.
          </p>

          <ul className="mt-10 space-y-4">
            {recommendedSites.map((site) => (
              <li key={site.url} className="bg-white rounded-lg border border-walnut/10 shadow-sm p-5 sm:p-6">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-walnut">
                  <a
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-gold underline-offset-2 hover:underline"
                  >
                    {site.name}
                  </a>
                </h2>
                <p className="mt-2 text-sm sm:text-base text-espresso/85 leading-relaxed">{site.description}</p>
              </li>
            ))}
          </ul>

          <p className="mt-8 flex flex-wrap gap-4 text-sm font-semibold">
            <a href="/" className="text-walnut hover:text-gold">
              ← Browse all books
            </a>
            <a href="/authors" className="text-walnut hover:text-gold">
              Meet the authors
            </a>
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
