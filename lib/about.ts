import { getSql, hasDatabaseUrl } from "./db";
import { parseTimestamp } from "./schema";

export const ABOUT_FALLBACK_DATE = "2026-12-22";

export type AboutPageContent = {
  curatorName: string;
  headline: string;
  intro: string;
  standardBody: string;
  curatorBio: string;
  sameAsUrls: string[];
  updatedAt: string;
  gscVerificationToken: string;
  bingVerificationToken: string;
};

export const defaultAboutContent: AboutPageContent = {
  curatorName: 'Mark "Zeke" Newhall',
  headline: "About BestCrimeReads",
  intro:
    "A quiet shelf for readers who would rather wait for a great crime novel than spend a night on a forgettable one.",
  standardBody: [
    "BestCrimeReads.com exists for one simple reason: there are too many mediocre mysteries competing for your reading time. Every title on these shelves meets a 4.5 stars or better standard, judged for pacing, atmosphere, plotting, character, and the feeling that the book stays with you after the last page.",
    "Every single book on BestCrimeReads.com has been personally read by Mark \"Zeke\" Newhall, the site's curator. There is no algorithmic filler, no unread roundup, and no paid placement. If a novel is here, it earned its place the old-fashioned way: someone sat down, finished it, and decided it was worth recommending.",
    "The catalog mixes newly released standouts with timeless crime, detective, and noir novels. The shelves are updated throughout the year as new books are read and verified.",
  ].join("\n\n"),
  curatorBio: [
    'BestCrimeReads.com is curated by Mark "Zeke" Newhall, a longtime editor and crime-fiction reader. Zeke has personally read every book on this site.',
    "The work is simple and stubborn: read widely, keep only the books that clear the 4.5-star bar, and write a short, honest note about why each one belongs.",
  ].join("\n\n"),
  sameAsUrls: [],
  updatedAt: ABOUT_FALLBACK_DATE,
  gscVerificationToken: "",
  bingVerificationToken: "",
};

const ABOUT_KEYS = {
  curatorName: "about_curator_name",
  headline: "about_headline",
  intro: "about_intro",
  standardBody: "about_standard_body",
  curatorBio: "about_curator_bio",
  sameAsUrls: "about_same_as_urls",
  updatedAt: "about_updated_at",
  gscVerificationToken: "gsc_verification_token",
  bingVerificationToken: "bing_verification_token",
} as const;

export function splitParagraphs(value: string) {
  return value
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function parseSameAsUrls(value: string) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^https?:\/\//i.test(line));
}

function setting(map: Record<string, string>, key: string, fallback: string) {
  const value = map[key];
  return value && value.trim() ? value : fallback;
}

export async function getSiteSettingMap(): Promise<Record<string, string>> {
  if (!hasDatabaseUrl()) return {};
  try {
    const sql = getSql();
    const rows = await sql`SELECT key, value FROM site_settings`;
    return Object.fromEntries(rows.map((row) => [String(row.key), String(row.value ?? "")]));
  } catch {
    return {};
  }
}

export async function getAboutContent(): Promise<AboutPageContent> {
  const map = await getSiteSettingMap();
  const updatedRaw = map[ABOUT_KEYS.updatedAt];
  return {
    curatorName: setting(map, ABOUT_KEYS.curatorName, defaultAboutContent.curatorName),
    headline: setting(map, ABOUT_KEYS.headline, defaultAboutContent.headline),
    intro: setting(map, ABOUT_KEYS.intro, defaultAboutContent.intro),
    standardBody: setting(map, ABOUT_KEYS.standardBody, defaultAboutContent.standardBody),
    curatorBio: setting(map, ABOUT_KEYS.curatorBio, defaultAboutContent.curatorBio),
    sameAsUrls: parseSameAsUrls(map[ABOUT_KEYS.sameAsUrls] || ""),
    updatedAt: parseTimestamp(updatedRaw) || ABOUT_FALLBACK_DATE,
    gscVerificationToken: (map[ABOUT_KEYS.gscVerificationToken] || "").trim(),
    bingVerificationToken: (map[ABOUT_KEYS.bingVerificationToken] || "").trim(),
  };
}

export async function upsertSiteSetting(key: string, value: string) {
  const sql = getSql();
  await sql`
    INSERT INTO site_settings (key, value, updated_at)
    VALUES (${key}, ${value}, NOW())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
  `;
}

export type AboutSaveInput = {
  curatorName: string;
  headline: string;
  intro: string;
  standardBody: string;
  curatorBio: string;
  sameAsUrls: string;
  gscVerificationToken: string;
  bingVerificationToken: string;
};

export function parseAboutSave(body: Record<string, unknown> | null): { data?: AboutSaveInput; error?: string } {
  if (!body) return { error: "About page details are required." };
  const curatorName = String(body.curatorName || "").trim();
  const headline = String(body.headline || "").trim();
  const intro = String(body.intro || "").trim();
  const standardBody = String(body.standardBody || "").trim();
  const curatorBio = String(body.curatorBio || "").trim();
  const sameAsUrls = String(body.sameAsUrls || "").trim();
  const gscVerificationToken = String(body.gscVerificationToken || "").trim();
  const bingVerificationToken = String(body.bingVerificationToken || "").trim();

  if (!curatorName || !headline || !intro || !standardBody || !curatorBio) {
    return { error: "Curator name, headline, intro, standard, and bio are required." };
  }

  return {
    data: {
      curatorName,
      headline,
      intro,
      standardBody,
      curatorBio,
      sameAsUrls,
      gscVerificationToken,
      bingVerificationToken,
    },
  };
}

export async function saveAboutContent(input: AboutSaveInput) {
  const updatedAt = new Date().toISOString();
  await upsertSiteSetting(ABOUT_KEYS.curatorName, input.curatorName);
  await upsertSiteSetting(ABOUT_KEYS.headline, input.headline);
  await upsertSiteSetting(ABOUT_KEYS.intro, input.intro);
  await upsertSiteSetting(ABOUT_KEYS.standardBody, input.standardBody);
  await upsertSiteSetting(ABOUT_KEYS.curatorBio, input.curatorBio);
  await upsertSiteSetting(ABOUT_KEYS.sameAsUrls, input.sameAsUrls);
  await upsertSiteSetting(ABOUT_KEYS.updatedAt, updatedAt);
  await upsertSiteSetting(ABOUT_KEYS.gscVerificationToken, input.gscVerificationToken);
  await upsertSiteSetting(ABOUT_KEYS.bingVerificationToken, input.bingVerificationToken);
  return updatedAt;
}
