import { getSql } from "./db";

export type Recipient = {
  email: string;
  unsubscribeToken: string | null;
};

export async function getUpdateRecipients(): Promise<Recipient[]> {
  const sql = getSql();
  const subscribers = await sql`
    SELECT email, unsubscribe_token
    FROM newsletter_subscribers
    WHERE active = TRUE
  `;
  const users = await sql`
    SELECT email
    FROM users
    WHERE email_updates_opt_in = TRUE
  `;

  const map = new Map<string, Recipient>();
  for (const row of subscribers) {
    const email = String(row.email).trim().toLowerCase();
    map.set(email, {
      email,
      unsubscribeToken: row.unsubscribe_token ? String(row.unsubscribe_token) : null,
    });
  }
  for (const row of users) {
    const email = String(row.email).trim().toLowerCase();
    if (!map.has(email)) {
      map.set(email, { email, unsubscribeToken: null });
    }
  }
  return [...map.values()];
}
