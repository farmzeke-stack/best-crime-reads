import { NextResponse } from "next/server";
import { getSql, hasDatabaseUrl } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") || "";
  if (!token) {
    return new NextResponse("Missing unsubscribe token.", { status: 400 });
  }
  if (!hasDatabaseUrl()) {
    return new NextResponse("Unsubscribe is unavailable until the database is configured.", { status: 503 });
  }

  const sql = getSql();
  const rows = await sql`
    UPDATE newsletter_subscribers
    SET active = FALSE
    WHERE unsubscribe_token = ${token}
    RETURNING email
  `;

  const email = rows[0]?.email ? String(rows[0].email) : null;
  if (email) {
    await sql`UPDATE users SET email_updates_opt_in = FALSE WHERE email = ${email}`;
  }

  const message = rows[0]
    ? "You have been unsubscribed from BestCrimeReads updates."
    : "This unsubscribe link is invalid or already used.";

  return new NextResponse(
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><title>Unsubscribed — BestCrimeReads.com</title></head>
     <body style="font-family:Georgia,serif;background:#FAF8F5;color:#1E1B18;padding:48px;text-align:center;">
       <h1>BestCrimeReads.com</h1>
       <p>${message}</p>
       <p><a href="/" style="color:#3B2417;">Back to the shelves</a></p>
     </body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8" } }
  );
}
