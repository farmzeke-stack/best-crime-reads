export function SiteFooter() {
  return (
    <footer className="bg-espresso text-cream/70 py-10 px-4 sm:px-6 text-sm">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="text-center md:text-left">
          <p className="font-serif text-cream font-semibold text-base">BestCrimeReads.com</p>
          <p className="text-xs text-cream/50 mt-1">All Books 4.5 Stars Or Better. &copy; 2026 BestCrimeReads.com</p>
        </div>
        <div className="flex flex-wrap justify-center gap-5 text-xs">
          <a href="/" className="hover:text-gold transition-colors">
            All Books
          </a>
          <a href="/authors" className="hover:text-gold transition-colors">
            Authors
          </a>
          <a href="/about" className="hover:text-gold transition-colors">
            About
          </a>
          <a href="/about#affiliate-disclosure" className="hover:text-gold transition-colors">
            Affiliate Disclosure
          </a>
          <a href="/privacy.html" className="hover:text-gold transition-colors">
            Privacy Policy
          </a>
        </div>
      </div>
      <div className="max-w-6xl mx-auto mt-6 pt-5 border-t border-cream/10 text-center md:text-left">
        <p className="text-xs text-cream/85 leading-relaxed">As an Amazon Associate I earn from qualifying purchases.</p>
        <p className="text-xs text-cream/60 mt-1 leading-relaxed">
          BestCrimeReads also participates in the Bookshop.org affiliate program.
        </p>
      </div>
    </footer>
  );
}
