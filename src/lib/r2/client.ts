import "server-only";
import { S3Client } from "@aws-sdk/client-s3";

/**
 * Server-only Cloudflare R2 client (S3-compatible API).
 * Credentials come from server env vars and must never reach the browser.
 */

let cached: S3Client | null = null;

export function r2Client(): S3Client {
  if (cached) return cached;

  const endpoint = process.env.R2_ENDPOINT;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error(
      "Cloudflare R2 is not configured. Set R2_ENDPOINT, R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY."
    );
  }

  cached = new S3Client({
    region: "auto",
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
  });
  return cached;
}

export function r2Bucket(): string {
  const bucket = process.env.R2_BUCKET_NAME;
  if (!bucket) throw new Error("R2_BUCKET_NAME is not set.");
  return bucket;
}

/** Public read URL for an object key (custom domain or r2.dev base). */
export function r2PublicUrl(key: string): string {
  const base = process.env.R2_PUBLIC_BASE_URL;
  if (!base) throw new Error("R2_PUBLIC_BASE_URL is not set.");
  return `${base.replace(/\/$/, "")}/${key}`;
}
