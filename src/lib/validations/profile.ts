import { z } from "zod";

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name"),
  phone: z
    .string()
    .trim()
    .min(9, "Enter a valid contact number")
    .regex(/^[+0-9 ()-]+$/, "Enter a valid contact number")
    .optional()
    .or(z.literal("")),
  whatsapp: z.string().trim().optional().or(z.literal("")),
  ownerType: z.enum(["Individual Owner", "Company", "Estate Owner"]),
  district: z.string().trim().optional().or(z.literal("")),
  city: z.string().trim().optional().or(z.literal("")),
  address: z.string().trim().optional().or(z.literal("")),
  publicContactHidden: z.boolean(),
});

export type ProfileInput = z.infer<typeof profileSchema>;
