import "server-only";
import { createClient } from "@/lib/supabase/server";
import { toPropertyTypeLabel, toPurposeLabel } from "@/lib/db/mappers";
import type { PropertyFormInput } from "@/lib/validations/property";
import type { PropertyImageRow, PropertyRow } from "@/types/supabase";

/**
 * A single property plus its photos, for the owner/admin edit page.
 * Relies on RLS to scope the result: an owner only ever gets their own
 * listing back, an admin gets any listing, everyone else gets null.
 */
export async function fetchPropertyForEdit(propertyId: string): Promise<{
  property: PropertyRow;
  images: { id: string; url: string; fileName: string }[];
} | null> {
  const supabase = await createClient();
  const { data: property } = await supabase
    .from("properties")
    .select("*")
    .eq("id", propertyId)
    .maybeSingle();
  if (!property) return null;

  const { data: images } = await supabase
    .from("property_images")
    .select("id, public_url, file_name, is_primary, sort_order")
    .eq("property_id", propertyId)
    .order("is_primary", { ascending: false })
    .order("sort_order", { ascending: true });

  return {
    property: property as PropertyRow,
    images: ((images ?? []) as PropertyImageRow[]).map((i) => ({
      id: i.id,
      url: i.public_url,
      fileName: i.file_name ?? "photo.jpg",
    })),
  };
}

function firstNearbyPlaceName(value: unknown): string {
  if (
    Array.isArray(value) &&
    value[0] &&
    typeof value[0] === "object" &&
    "name" in (value[0] as Record<string, unknown>)
  ) {
    return String((value[0] as { name: unknown }).name ?? "");
  }
  return "";
}

/** "20 ft" → 20 */
function parseRoadWidth(value: string | null): number | undefined {
  if (!value) return undefined;
  const match = value.match(/[\d.]+/);
  return match ? Number(match[0]) : undefined;
}

/** Maps a stored property row to the PropertyForm's pre-filled input shape. */
export function propertyRowToFormInitialValues(property: PropertyRow): PropertyFormInput {
  return {
    title: property.title,
    type: toPropertyTypeLabel(property.type),
    purpose: toPurposeLabel(property.purpose),
    price: property.price != null ? Number(property.price) : 0,
    shortDescription: property.description ?? property.short_description ?? "",
    district: property.district as PropertyFormInput["district"],
    city: property.city,
    addressLine: property.private_address ?? "",
    landmark: firstNearbyPlaceName(property.nearby_places),
    landSize: property.land_size != null ? Number(property.land_size) : undefined,
    landUnit: (property.land_unit as "Perches" | "Acres") ?? "Perches",
    bedrooms: property.bedrooms ?? undefined,
    bathrooms: property.bathrooms ?? undefined,
    floors: property.floors ?? undefined,
    parking: property.parking ?? undefined,
    roadWidth: parseRoadWidth(property.road_width),
    roadAccessType: property.road_access ?? "",
    ownerNote: "",
  };
}
