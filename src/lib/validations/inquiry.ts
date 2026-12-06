import { z } from "zod";

export const inquirySchema = z.object({
  buyerName: z.string().trim().min(2, "Enter your name"),
  buyerPhone: z
    .string()
    .trim()
    .min(9, "Enter a valid phone number")
    .regex(/^[+0-9 ()-]+$/, "Enter a valid phone number"),
  buyerWhatsapp: z.string().trim().optional().or(z.literal("")),
  buyerEmail: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  preferredViewingDate: z.string().optional().or(z.literal("")),
  message: z.string().trim().max(2000, "Message is too long").optional().or(z.literal("")),
  propertyId: z.string().uuid().optional(),
});

export type InquiryInput = z.infer<typeof inquirySchema>;
