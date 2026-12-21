import { HomeApp } from "@/components/HomeApp";
import { featuredAuthorHrefByName } from "@/lib/authors";
import { getCatalogContext } from "@/lib/catalog";
import { homepageJsonLd } from "@/lib/jsonld";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ latest?: string; suggest?: string; signin?: string }>;
}) {
  const [{ books, settings, user, readBookIds }, params] = await Promise.all([
    getCatalogContext(),
    searchParams,
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageJsonLd(books)) }}
      />
      <HomeApp
        initialBooks={books}
        settings={settings}
        initialUser={user}
        initialReadBookIds={readBookIds}
        authorHrefs={featuredAuthorHrefByName(books)}
        initialLatest={params.latest === "1"}
        initialSuggest={params.suggest === "1"}
        initialSignIn={params.signin === "1"}
      />
    </>
  );
}
