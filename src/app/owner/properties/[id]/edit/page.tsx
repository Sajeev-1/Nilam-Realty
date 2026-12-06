import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  fetchPropertyForEdit,
  propertyRowToFormInitialValues,
} from "@/lib/db/property-edit";
import { PropertyForm } from "@/components/forms/PropertyForm";

export const metadata: Metadata = {
  title: "Edit Property",
};

type Params = Promise<{ id: string }>;

export default async function OwnerEditPropertyPage({ params }: { params: Params }) {
  const { id } = await params;
  const result = await fetchPropertyForEdit(id);
  if (!result) notFound();
  const { property, images } = result;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-gold-700">Owner Dashboard</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-navy-900 md:text-3xl">
          Edit Property
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
          Update &ldquo;{property.title}&rdquo;. Changes save immediately —
          this won&apos;t affect its current status or Featured Listing.
        </p>
      </div>

      <PropertyForm
        variant="owner"
        editing={{
          propertyId: property.id,
          ownerId: property.owner_id,
          redirectTo: "/owner/properties",
          initialValues: propertyRowToFormInitialValues(property),
          initialAmenities: property.amenities,
          initialLegal: property.features,
          initialNegotiable: property.price_label?.includes("(negotiable)") ?? false,
          initialPhotos: images.map((i) => ({
            id: i.id,
            url: i.url,
            name: i.fileName,
          })),
          initialMapLat: property.map_lat != null ? Number(property.map_lat) : null,
          initialMapLng: property.map_lng != null ? Number(property.map_lng) : null,
        }}
      />
    </div>
  );
}
