import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import { propertyRowToProperty } from "@/lib/db/mappers";
import type { FeaturedListingRequestRow, PropertyRow } from "@/types/supabase";
import {
  OwnerListingsClient,
  type OwnerListing,
} from "@/components/dashboard/OwnerListingsClient";

export const metadata: Metadata = {
  title: "My Listings",
};

export default async function OwnerPropertiesPage() {
  const session = await getSessionProfile();
  if (!session?.profile) redirect("/login?redirect=/owner/properties");

  const supabase = await createClient();
  const [{ data: propertyRows }, { data: requestRows }] = await Promise.all([
    supabase
      .from("properties")
      .select("*")
      .eq("owner_id", session.userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("featured_listing_requests")
      .select("*")
      .eq("owner_id", session.userId)
      .order("created_at", { ascending: false }),
  ]);

  // Latest featured request per property (for payment instructions/upload).
  const latestRequestByProperty = new Map<
    string,
    Pick<FeaturedListingRequestRow, "id" | "payment_reference">
  >();
  for (const req of (requestRows ?? []) as FeaturedListingRequestRow[]) {
    if (!latestRequestByProperty.has(req.property_id)) {
      latestRequestByProperty.set(req.property_id, {
        id: req.id,
        payment_reference: req.payment_reference,
      });
    }
  }

  const listings: OwnerListing[] = ((propertyRows ?? []) as PropertyRow[]).map(
    (row) => {
      const request = latestRequestByProperty.get(row.id);
      return {
        property: propertyRowToProperty(row),
        featuredRequestId: request?.id ?? null,
        featuredReference: request?.payment_reference ?? null,
      };
    }
  );

  return <OwnerListingsClient listings={listings} userId={session.userId} />;
}
