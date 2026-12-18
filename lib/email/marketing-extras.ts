/**
 * Extra addresses for a marketing email (2026-12-18): an admin can paste
 * email addresses of people who are not customers (one per line, or separated
 * by commas, semicolons or spaces). Shared by the composer and the server.
 */

/** At most this many extra addresses per campaign. */
export const MARKETING_MAX_EXTRA_EMAILS = 1000;

const EMAIL = /^[^\s@<>(),;:"[\]]+@[^\s@<>(),;:"[\]]+\.[a-z]{2,}$/i;

/** Valid addresses (lower case, without duplicates) and the entries that are not addresses. */
export function parseExtraEmails(text: string | null | undefined): { emails: string[]; invalid: string[] } {
  const emails = new Set<string>();
  const invalid: string[] = [];
  // Accept "Name <someone@example.com>" as pasted from a mail app: keep the address.
  const plain = (text ?? "").replace(/[^<>\n,;]*<([^<>\s]+)>/g, " $1 ");
  for (const raw of plain.split(/[\s,;]+/)) {
    const entry = raw.trim();
    if (!entry) continue;
    if (entry.length <= 254 && EMAIL.test(entry)) emails.add(entry.toLowerCase());
    else invalid.push(entry);
  }
  return { emails: [...emails], invalid };
}
