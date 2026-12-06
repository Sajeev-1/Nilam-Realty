import { z } from "zod";

export const PAYMENT_SCREENSHOT_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const PAYMENT_SCREENSHOT_MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export const paymentScreenshotSchema = z.object({
  fileName: z.string().min(1),
  contentType: z.enum(PAYMENT_SCREENSHOT_TYPES, {
    message: "Screenshot must be a JPG, PNG, or WebP image",
  }),
  size: z
    .number()
    .positive()
    .max(PAYMENT_SCREENSHOT_MAX_BYTES, "Screenshot must be under 5 MB"),
});

export const featuredRejectSchema = z.object({
  reason: z.string().trim().min(4, "Add a short reason for the owner"),
});
