import "server-only";
import { createClient } from "@/lib/supabase/server";
import { publicRowToProperty } from "@/lib/db/mappers";
import type { Property } from "@/types/property";
import type {
  PublishedPropertyImagePublicRow,
  PublishedPropertyPublicRow,
} from "@/types/supabase";

/**
 * Public-page data access. Everything here reads from the privacy-safe
 * public views — owner contact details are structurally unreachable.
 */

/** Featured-first published properties for the home page. */
export async function fetchHomeProperties(limit = 6): Promise<Property[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("published_properties_public")
    .select("*")
    .order("is_featured", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error || !data) return [];
  return (data as PublishedPropertyPublicRow[]).map((row) =>
    publicRowToProperty(row)
  );
}

/**
 * All published properties for the explorer (featured first, newest next).
 * Capped — move to server-driven pagination if the catalogue outgrows this.
 */
export async function fetchPublishedProperties(limit = 500): Promise<Property[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("published_properties_public")
    .select("*")
    .order("is_featured", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error || !data) return [];
  return (data as PublishedPropertyPublicRow[]).map((row) =>
    publicRowToProperty(row)
  );
}

/** One published property (by slug, falling back to id) with its gallery. */
export async function fetchPublishedProperty(
  slugOrId: string
): Promise<Property | null> {
  const supabase = await createClient();

  let { data: row } = await supabase
    .from("published_properties_public")
    .select("*")
    .eq("slug", slugOrId)
    .maybeSingle();

  if (!row && /^[0-9a-f-]{36}$/i.test(slugOrId)) {
    ({ data: row } = await supabase
      .from("published_properties_public")
      .select("*")
      .eq("id", slugOrId)
      .maybeSingle());
  }

  if (!row) return null;

  const { data: images } = await supabase
    .from("published_property_images_public")
    .select("*")
    .eq("property_id", row.id)
    .order("is_primary", { ascending: false })
    .order("sort_order", { ascending: true });

  return publicRowToProperty(
    row as PublishedPropertyPublicRow,
    ((images ?? []) as PublishedPropertyImagePublicRow[]).map((i) => i.public_url)
  );
}

/** Best-effort anonymous view counter (ignores failures). */
export async function recordPropertyView(slug: string): Promise<void> {
  const supabase = await createClient();
  await supabase.rpc("increment_property_views", { property_slug: slug });
}

/** Same type or district, excluding the current listing. */
export async function fetchSimilarProperties(
  property: Property,
  limit = 3
): Promise<Property[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("published_properties_public")
    .select("*")
    .neq("id", property.id)
    .eq("district", property.district)
    .order("is_featured", { ascending: false })
    .order("published_at", { ascending: false })
    .limit(limit);

  let rows = (data ?? []) as PublishedPropertyPublicRow[];

  if (rows.length < limit) {
    const { data: more } = await supabase
      .from("published_properties_public")
      .select("*")
      .neq("id", property.id)
      .neq("district", property.district)
      .order("is_featured", { ascending: false })
      .order("published_at", { ascending: false })
      .limit(limit - rows.length);
    rows = rows.concat(((more ?? []) as PublishedPropertyPublicRow[]));
  }

  return rows.map((row) => publicRowToProperty(row));
}
