import "server-only";
import { customAlphabet } from "nanoid";

const id = customAlphabet("abcdefghijklmnopqrstuvwxyz0123456789", 8);

/** Sanitised lowercase file extension (default jpg). */
function extOf(fileName: string): string {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  return /^[a-z0-9]{2,5}$/.test(ext) ? ext : "jpg";
}

/**
 * Object keys are always generated server-side — never accepted from the
 * client — so a user cannot write outside their own prefix.
 */

export function createPropertyImageKey({
  userId,
  propertyId,
  fileName,
}: {
  userId: string;
  propertyId: string;
  fileName: string;
}): string {
  return `properties/${userId}/${propertyId}/${Date.now()}-${id()}.${extOf(fileName)}`;
}

export function createFeaturedPaymentScreenshotKey({
  userId,
  requestId,
  fileName,
}: {
  userId: string;
  requestId: string;
  fileName: string;
}): string {
  return `featured-payments/${userId}/${requestId}/${Date.now()}-${id()}.${extOf(fileName)}`;
}
