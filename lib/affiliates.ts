const ISBN13_PATTERN = /^97[89]\d{10}$/;

export function amazonUrl(query: string, tag: string) {
  const base = `https://www.amazon.com/s?k=${encodeURIComponent(query)}&i=stripbooks`;
  return tag ? `${base}&tag=${encodeURIComponent(tag)}` : base;
}

export function audibleUrl(query: string, tag: string) {
  const base = `https://www.amazon.com/s?k=${encodeURIComponent(query)}&i=audible`;
  return tag ? `${base}&tag=${encodeURIComponent(tag)}` : base;
}

export function bookshopUrl(query: string, affiliateId: string, fallbackQuery = "") {
  const trimmedQuery = query.trim() || fallbackQuery.trim();
  const isbn13 = trimmedQuery.replace(/[\s-]/g, "");
  const affiliate = affiliateId.trim();

  if (ISBN13_PATTERN.test(isbn13)) {
    if (affiliate) {
      return `https://bookshop.org/a/${encodeURIComponent(affiliate)}/${isbn13}`;
    }
    return `https://bookshop.org/search?keywords=${encodeURIComponent(isbn13)}`;
  }

  const searchUrl = `https://bookshop.org/search?keywords=${encodeURIComponent(trimmedQuery)}`;
  return affiliate ? `${searchUrl}&affiliate=${encodeURIComponent(affiliate)}` : searchUrl;
}
