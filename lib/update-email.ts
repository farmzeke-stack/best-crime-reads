import type { Book } from "./types";

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://bestcrimereads.com").replace(/\/$/, "");
}

export function buildUpdateEmail(opts: {
  subject: string;
  introNote: string;
  books: Book[];
  unsubscribeUrl?: string | null;
}) {
  const booksHtml = opts.books
    .map(
      (book) => `
        <tr>
          <td style="padding:12px 0;border-bottom:1px solid #F1ECE4;">
            <strong style="color:#3B2417;font-family:Georgia,serif;">${escapeHtml(book.title)}</strong><br/>
            <span style="color:#1E1B18;">by ${escapeHtml(book.author)}</span>
            <span style="color:#C88A2E;"> · ★ ${book.rating}</span>
            <p style="margin:8px 0 0;color:#1E1B18;font-size:14px;line-height:1.5;">${escapeHtml(book.hook)}</p>
          </td>
        </tr>`
    )
    .join("");

  const unsubscribe = opts.unsubscribeUrl
    ? `<p style="font-size:12px;color:#1E1B18;"><a href="${opts.unsubscribeUrl}">Unsubscribe</a> from BestCrimeReads updates.</p>`
    : `<p style="font-size:12px;color:#1E1B18;">You can unsubscribe anytime from BestCrimeReads member updates.</p>`;

  const html = `
    <div style="background:#FAF8F5;padding:24px;font-family:Inter,Arial,sans-serif;color:#1E1B18;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #F1ECE4;border-radius:8px;padding:24px;">
        <p style="color:#C88A2E;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;font-weight:700;">BestCrimeReads.com</p>
        <h1 style="font-family:Georgia,serif;color:#3B2417;font-size:24px;">${escapeHtml(opts.subject)}</h1>
        <p style="line-height:1.6;">${escapeHtml(opts.introNote)}</p>
        <table style="width:100%;border-collapse:collapse;">${booksHtml}</table>
        <p style="margin-top:20px;"><a href="${siteUrl()}" style="color:#3B2417;font-weight:700;">Browse the shelves</a></p>
        ${unsubscribe}
        <p style="font-size:11px;color:#1E1B18;">As an Amazon Associate I earn from qualifying purchases.</p>
      </div>
    </div>
  `;

  const text = [
    opts.subject,
    "",
    opts.introNote,
    "",
    ...opts.books.map((book) => `${book.title} by ${book.author} (★ ${book.rating})\n${book.hook}`),
    "",
    opts.unsubscribeUrl ? `Unsubscribe: ${opts.unsubscribeUrl}` : "",
  ].join("\n");

  return { html, text };
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
