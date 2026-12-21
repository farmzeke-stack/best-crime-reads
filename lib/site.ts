export const SITE_URL = "https://bestcrimereads.com";
export const SITE_NAME = "BestCrimeReads.com";
export const SITE_TITLE = "BestCrimeReads.com — All Books 4.5 Stars Or Better";
export const SITE_DESCRIPTION =
  "Curated mystery, crime, detective, and noir novels rated 4.5 stars or better.";
export const LATEST_ADDITIONS_LABEL = "Latest Additions";

export function absoluteUrl(path = "/") {
  if (!path || path === "/") return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
