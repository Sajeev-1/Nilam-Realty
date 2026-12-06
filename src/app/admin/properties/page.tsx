import type { Metadata } from "next";
import { fetchAdminProperties, fetchAdminPropertyImagesMap } from "@/lib/db/admin";
import {
  propertyRowToProperty,
  toOwnerTypeLabel,
  toVerificationLabel,
} from "@/lib/db/mappers";
import type { FeaturedListingRequestRow } from "@/types/supabase";
import { createClient } from "@/lib/supabase/server";
import {
  AdminPropertiesClient,
  type AdminPropertyRow,
} from "@/components/dashboard/AdminPropertiesClient";

export const metadata: Metadata = {
  title: "Property Management",
};

export default async function AdminPropertiesPage() {
  const [{ properties, ownersById }, imagesByProperty, supabase] = await Promise.all([
    fetchAdminProperties(),
    fetchAdminPropertyImagesMap(),
    createClient(),
  ]);

  const { data: requestRows } = await supabase
    .from("featured_listing_requests")
    .select("*")
    .order("created_at", { ascending: false });

  const latestRequestByProperty = new Map<
    string,
    Pick<FeaturedListingRequestRow, "id" | "payment_screenshot_url" | "payment_reference">
  >();
  for (const req of (requestRows ?? []) as FeaturedListingRequestRow[]) {
    if (!latestRequestByProperty.has(req.property_id)) {
      latestRequestByProperty.set(req.property_id, req);
    }
  }

  const rows: AdminPropertyRow[] = properties.map((row) => {
    const owner = ownersById.get(row.owner_id);
    const images = imagesByProperty.get(row.id) ?? [];
    const request = latestRequestByProperty.get(row.id);
    return {
      property: propertyRowToProperty(row, images),
      owner: {
        name: owner?.full_name ?? "—",
        typeLabel: toOwnerTypeLabel(owner?.owner_type ?? null),
        phone: owner?.phone ?? null,
        email: owner?.email ?? null,
        district: owner?.district ?? null,
        verificationLabel: toVerificationLabel(owner?.verification_status ?? null),
      },
      featuredRequestId: request?.id ?? null,
      featuredScreenshotUrl: request?.payment_screenshot_url ?? null,
      featuredPaymentReference: request?.payment_reference ?? null,
    };
  });

  return <AdminPropertiesClient rows={rows} />;
}
