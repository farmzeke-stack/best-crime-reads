import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { aboutJsonLd } from "@/lib/jsonld";
import { SITE_NAME } from "@/lib/site";

const ABOUT_TITLE = "About BestCrimeReads.com — Personally Curated 4.5+ Star Crime Reads";
const ABOUT_DESCRIPTION =
  "Every book on BestCrimeReads.com has been personally read by the site's curator. Learn about the 4.5-star standard, the curator, and our affiliate disclosure.";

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

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd()) }}
      />
      <SiteHeader />
      <main className="shelf-canvas">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <p className="text-gold text-xs font-semibold uppercase tracking-widest mb-2">{SITE_NAME}</p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-walnut">About BestCrimeReads</h1>
          <p className="mt-4 text-base text-espresso/80 leading-relaxed">
            A quiet shelf for readers who would rather wait for a great crime novel than spend a night on a forgettable
            one.
          </p>

          <article className="mt-8 bg-white rounded-lg border border-walnut/10 shadow-sm p-6 sm:p-8 space-y-8 text-sm sm:text-base text-espresso/85 leading-relaxed">
            <section className="space-y-3">
              <h2 className="font-serif text-2xl font-bold text-walnut">The 4.5-star standard</h2>
              <p>
                BestCrimeReads.com exists for one simple reason: there are too many mediocre mysteries competing for
                your reading time. Every title on these shelves meets a <strong>4.5 stars or better</strong> standard,
                judged for pacing, atmosphere, plotting, character, and the feeling that the book stays with you after
                the last page.
              </p>
              <p>
                <strong>Every single book on BestCrimeReads.com has been personally read by the site&apos;s curator.</strong>{" "}
                There is no algorithmic filler, no unread roundup, and no paid placement. If a novel is here, it earned
                its place the old-fashioned way: someone sat down, finished it, and decided it was worth recommending.
              </p>
              <p>
                The catalog mixes newly released standouts with timeless crime, detective, and noir novels. The shelves
                are updated throughout the year as new books are read and verified.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-2xl font-bold text-walnut">About the Curator</h2>
              <p>
                BestCrimeReads is maintained by a longtime crime-fiction reader and editor who has personally read every
                book on this site. The work is simple and stubborn: read widely, keep only the books that clear the
                4.5-star bar, and write a short, honest note about why each one belongs.
              </p>
              <p>
                This page is the public home for that standard. More of the curator&apos;s own notes can be added here
                over time.
              </p>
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
