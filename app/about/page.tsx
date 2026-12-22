import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getAboutContent, splitParagraphs } from "@/lib/about";
import { aboutJsonLd } from "@/lib/jsonld";
import { formatDisplayDate } from "@/lib/dates";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

const ABOUT_TITLE = "About BestCrimeReads.com — Personally Curated 4.5+ Star Crime Reads";
const ABOUT_DESCRIPTION =
  "Every book on BestCrimeReads.com has been personally read by curator Mark \"Zeke\" Newhall. Learn about the 4.5-star standard, the curator, and our affiliate disclosure.";

export const metadata: Metadata = {
  title: ABOUT_TITLE,
  description: ABOUT_DESCRIPTION,
  alternates: { canonical: "/about" },
  openGraph: {
    title: ABOUT_TITLE,
    description: ABOUT_DESCRIPTION,
    type: "website",
    url: "/about",
    siteName: SITE_NAME,
    locale: "en_US",
  },
};

export default async function AboutPage() {
  const about = await getAboutContent();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            aboutJsonLd({
              curatorName: about.curatorName,
              curatorBio: about.curatorBio,
              sameAsUrls: about.sameAsUrls,
              updatedAt: about.updatedAt,
            }),
          ),
        }}
      />
      <SiteHeader />
      <main className="shelf-canvas">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <p className="text-gold text-xs font-semibold uppercase tracking-widest mb-2">{SITE_NAME}</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-walnut">{about.headline}</h1>
          <p className="mt-4 text-base text-espresso/80 leading-relaxed">{about.intro}</p>
          <p className="mt-2 text-xs font-medium text-espresso/60">Last updated {formatDisplayDate(about.updatedAt)}</p>

          <article className="mt-8 bg-white rounded-lg border border-walnut/10 shadow-sm p-6 sm:p-8 space-y-8 text-sm sm:text-base text-espresso/85 leading-relaxed">
            <section className="space-y-3">
              <h2 className="font-serif text-2xl font-bold text-walnut">The 4.5-star standard</h2>
              {splitParagraphs(about.standardBody).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-2xl font-bold text-walnut">About the Curator</h2>
              <p className="font-semibold text-walnut">{about.curatorName}</p>
              {splitParagraphs(about.curatorBio).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </section>

            <section id="affiliate-disclosure" className="space-y-3 scroll-mt-24">
              <h2 className="font-serif text-2xl font-bold text-walnut">Affiliate disclosure</h2>
              <p>As an Amazon Associate I earn from qualifying purchases.</p>
              <p>
                BestCrimeReads.com is a reader-supported curation site. When you click links to retailers such as Amazon,
                Audible, or Bookshop.org and make a purchase, we may earn a small affiliate commission at no extra cost
                to you.
              </p>
              <p>BestCrimeReads also participates in the Bookshop.org affiliate program.</p>
              <p>
                Because book prices fluctuate frequently, we do not display static prices on our site. Please check the
                retailer page for current pricing and availability.
              </p>
              <p>
                For details on how this site handles visitor information, read the{" "}
                <a href="/privacy.html" className="font-semibold text-walnut hover:text-gold underline-offset-2 hover:underline">
                  Privacy Policy
                </a>
                .
              </p>
            </section>
          </article>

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
