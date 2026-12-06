export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AllowedImageType = (typeof ALLOWED_IMAGE_TYPES)[number];

export const MAX_PROPERTY_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
export const MAX_PAYMENT_SCREENSHOT_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_IMAGES_PER_PROPERTY = 15;

export function isAllowedImageType(type: string): type is AllowedImageType {
  return (ALLOWED_IMAGE_TYPES as readonly string[]).includes(type);
}

export function validateUpload({
  contentType,
  size,
  uploadType,
}: {
  contentType: string;
  size: number;
  uploadType: "property-image" | "featured-payment-screenshot";
}): string | null {
  if (!isAllowedImageType(contentType)) {
    return "Only JPG, PNG, or WebP images are allowed.";
  }
  const limit =
    uploadType === "property-image"
      ? MAX_PROPERTY_IMAGE_BYTES
      : MAX_PAYMENT_SCREENSHOT_BYTES;
  if (!Number.isFinite(size) || size <= 0) {
    return "Invalid file size.";
  }
  if (size > limit) {
    return `File is too large. Maximum size is ${Math.round(limit / 1024 / 1024)} MB.`;
  }
  return null;
}
