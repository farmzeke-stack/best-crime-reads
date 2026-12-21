import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { requireAdmin } from "@/lib/auth";
import { getSql, hasDatabaseUrl } from "@/lib/db";
import { dbUnavailable, jsonError } from "@/lib/http";
import { getUpdateRecipients } from "@/lib/recipients";
import { getBooks } from "@/lib/seed";
import { LATEST_ADDITIONS_LABEL } from "@/lib/site";
import { buildUpdateEmail, siteUrl } from "@/lib/update-email";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const admin = await requireAdmin();
  if (!admin) return jsonError("Admin access required.", 403);

  const books = (await getBooks()).filter((book) => book.isLatestBatch);
  const recipients = await getUpdateRecipients();
  return NextResponse.json({
    books,
    recipientCount: recipients.length,
    resendConfigured: Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL),
  });
}

export async function POST(request: Request) {
  if (!hasDatabaseUrl()) return dbUnavailable();
  const admin = await requireAdmin();
  if (!admin) return jsonError("Admin access required.", 403);

  const body = await request.json().catch(() => null);
  const previewOnly = Boolean(body?.preview);
  const subject = String(body?.subject || "New 4.5+ Star Books Added").trim();
  const introNote = String(body?.introNote || "").trim();
  if (!subject) return jsonError("Subject is required.");

  const books = (await getBooks()).filter((book) => book.isLatestBatch);
  if (books.length === 0) return jsonError(`There are no ${LATEST_ADDITIONS_LABEL} to include.`);

  const recipients = await getUpdateRecipients();
  const preview = buildUpdateEmail({
    subject,
    introNote: introNote || "A few newly verified 4.5+ star crime reads just landed on the shelves.",
    books,
    unsubscribeUrl: `${siteUrl()}/api/newsletter/unsubscribe?token=preview`,
  });

  if (previewOnly) {
    return NextResponse.json({
      preview: true,
      recipientCount: recipients.length,
      html: preview.html,
      text: preview.text,
    });
  }

  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  if (!resendKey || !fromEmail) {
    return NextResponse.json({
      preview: true,
      sent: false,
      recipientCount: recipients.length,
      html: preview.html,
      message:
        "Preview mode is active until Resend env vars are added. Set RESEND_API_KEY and RESEND_FROM_EMAIL to send this update.",
    });
  }

  const sql = getSql();
  const resend = new Resend(resendKey);
  let sent = 0;
  const errors: string[] = [];

  for (const recipient of recipients) {
    let token = recipient.unsubscribeToken;
    if (!token) {
      token = randomBytes(24).toString("hex");
      await sql`
        INSERT INTO newsletter_subscribers (email, unsubscribe_token, active)
        VALUES (${recipient.email}, ${token}, TRUE)
        ON CONFLICT (email) DO UPDATE SET active = TRUE
      `;
      const existing = await sql`
        SELECT unsubscribe_token FROM newsletter_subscribers WHERE email = ${recipient.email} LIMIT 1
      `;
      token = String(existing[0]?.unsubscribe_token || token);
    }

    const email = buildUpdateEmail({
      subject,
      introNote: introNote || "A few newly verified 4.5+ star crime reads just landed on the shelves.",
      books,
      unsubscribeUrl: `${siteUrl()}/api/newsletter/unsubscribe?token=${token}`,
    });

    const { error } = await resend.emails.send(
      {
        from: fromEmail,
        to: [recipient.email],
        subject,
        html: email.html,
        text: email.text,
        headers: {
          "List-Unsubscribe": `<${siteUrl()}/api/newsletter/unsubscribe?token=${token}>`,
        },
      },
      { idempotencyKey: `new-books-update/${admin.id}/${subject}/${recipient.email}`.slice(0, 256) }
    );

    if (error) {
      errors.push(`${recipient.email}: ${error.message}`);
    } else {
      sent += 1;
    }
  }

  await sql`
    INSERT INTO email_campaigns (subject, intro_note, book_ids, recipient_count, sent_by_user_id)
    VALUES (
      ${subject},
      ${introNote || null},
      ${`{${books.map((book) => book.id).join(",")}}`}::integer[],
      ${sent},
      ${admin.id}
    )
  `;

  return NextResponse.json({
    sent: true,
    recipientCount: sent,
    failed: errors.length,
    errors: errors.slice(0, 5),
  });
}
