import { SITE_URL, absoluteUrl } from "./site";

export const INDEXNOW_FALLBACK_KEY = "5c5f71d76913242f4cfba51e51aeccd8";
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

export function getIndexNowKey() {
  const fromEnv = String(process.env.INDEXNOW_KEY || "").trim();
  return fromEnv || INDEXNOW_FALLBACK_KEY;
}

export function indexNowKeyLocation() {
  return `${SITE_URL}/${getIndexNowKey()}.txt`;
}

function isProductionCanonicalHost() {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return false;
  if (process.env.NODE_ENV !== "production") return false;
  const site = String(process.env.NEXT_PUBLIC_SITE_URL || SITE_URL).replace(/\/$/, "");
  return site === SITE_URL || process.env.VERCEL_ENV === "production";
}

export function canonicalIndexNowUrls(paths: string[]) {
  const unique = new Set<string>();
  for (const path of paths) {
    unique.add(absoluteUrl(path));
  }
  return [...unique];
}

export async function pingIndexNow(paths: string[]) {
  try {
    if (!isProductionCanonicalHost()) return;
    const urlList = canonicalIndexNowUrls(paths);
    if (urlList.length === 0) return;

    const key = getIndexNowKey();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    try {
      await fetch(INDEXNOW_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({
          host: "bestcrimereads.com",
          key,
          keyLocation: `${SITE_URL}/${key}.txt`,
          urlList,
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }
  } catch {
    // Admin saves must never fail because IndexNow is unreachable.
  }
}

export function bookChangeIndexNowPaths(authorSlug?: string | null) {
  const paths = ["/", "/authors", "/sitemap.xml"];
  if (authorSlug) paths.push(`/authors/${authorSlug}`);
  return paths;
}
