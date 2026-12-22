export type Book = {
  id: number;
  slug: string;
  title: string;
  author: string;
  series: string | null;
  category: string;
  secondaryCategory?: string | null;
  rating: number;
  year: number;
  hook: string;
  coverUrl: string;
  amazonQuery: string;
  bookshopQuery: string;
  hasAudible: boolean;
  isLatestBatch: boolean;
  sortPosition: number;
  batchLabel: string | null;
  zekesNote: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

export type SiteSettings = {
  shuffleSeed: string;
  latestBatchLabel: string;
  amazonTag: string;
  bookshopAffiliateId: string;
};

export type SessionUser = {
  id: number;
  email: string;
  name: string | null;
  isAdmin: boolean;
  emailUpdatesOptIn: boolean;
};

export type SeedBook = {
  slug: string;
  title: string;
  author: string;
  series: string | null;
  category: string;
  secondaryCategory: string | null;
  rating: number;
  year: number;
  hook: string;
  coverUrl: string;
  amazonQuery: string;
  bookshopQuery: string;
  hasAudible: boolean;
  isLatestBatch: boolean;
  sortPosition: number;
  batchLabel: string | null;
};
