export function amazonUrl(query: string, tag: string) {
  const base = `https://www.amazon.com/s?k=${encodeURIComponent(query)}&i=stripbooks`;
  return tag ? `${base}&tag=${encodeURIComponent(tag)}` : base;
}

export function audibleUrl(query: string, tag: string) {
  const base = `https://www.amazon.com/s?k=${encodeURIComponent(query)}&i=audible`;
  return tag ? `${base}&tag=${encodeURIComponent(tag)}` : base;
}

export function bookshopUrl(query: string, affiliateId: string) {
  const keywords = encodeURIComponent(query);
  if (affiliateId) {
    return `https://bookshop.org/a/${encodeURIComponent(affiliateId)}/search?keywords=${keywords}`;
  }
  return `https://bookshop.org/search?keywords=${keywords}`;
}
