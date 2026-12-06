import slugify from "slugify";
import { customAlphabet } from "nanoid";

const shortId = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 4);

/**
 * URL slug from a listing title with a short random suffix to avoid
 * collisions, e.g. "prime-residential-land-in-malabe-a7k2".
 */
export function propertySlug(title: string): string {
  const base = slugify(title, { lower: true, strict: true, trim: true }).slice(0, 72);
  return `${base}-${shortId()}`;
}

/** Payment reference for Featured Listing requests, e.g. NRH-FEATURED-A7K2X9. */
export function featuredPaymentReference(): string {
  const ref = customAlphabet("ABCDEFGHJKLMNPQRSTUVWXYZ23456789", 6);
  return `NRH-FEATURED-${ref()}`;
}
