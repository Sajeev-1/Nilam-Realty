import { z } from "zod";
import { DISTRICTS, PROPERTY_PURPOSES, PROPERTY_TYPES } from "@/lib/constants";

/** "" / null / NaN → undefined, otherwise coerce to number. */
const optionalNumber = z.preprocess(
  (v) => (v === "" || v == null || Number.isNaN(Number(v)) ? undefined : Number(v)),
  z.number().min(0).optional()
);

export const propertySchema = z.object({
  title: z.string().trim().min(8, "Give the listing a descriptive title"),
  type: z.enum(PROPERTY_TYPES, { message: "Select a property type" }),
  purpose: z.enum(PROPERTY_PURPOSES, { message: "Select a purpose" }),
  price: z.preprocess(
    (v) => (v === "" || v == null ? undefined : Number(v)),
    z
      .number({ message: "Enter the price in rupees" })
      .positive("Enter the price in rupees")
  ),
  shortDescription: z
    .string()
    .trim()
    .min(30, "Describe the property in at least 30 characters"),
  district: z.enum(DISTRICTS, { message: "Select a district" }),
  city: z.string().trim().min(2, "Enter the city or town"),
  addressLine: z.string().trim().max(300).optional().or(z.literal("")),
  landmark: z.string().trim().max(200).optional().or(z.literal("")),
  landSize: optionalNumber,
  landUnit: z.enum(["Perches", "Acres"]),
  bedrooms: optionalNumber,
  bathrooms: optionalNumber,
  floors: optionalNumber,
  parking: optionalNumber,
  roadWidth: optionalNumber,
  roadAccessType: z.string().optional().or(z.literal("")),
  ownerNote: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type PropertyFormInput = z.input<typeof propertySchema>;
export type PropertyFormOutput = z.output<typeof propertySchema>;
