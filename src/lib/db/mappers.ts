/**
 * Bidirectional mappers between database enum values (snake_case) and the
 * human-readable labels the existing UI components were built around.
 * Keeping the label types intact preserves the whole component layer
 * (PropertyCard, StatusBadge, FeaturedStatusBadge, …) unchanged.
 */

import type {
  FeaturedStatus,
  LandUnit,
  LegalChecklist,
  NearbyPlace,
  Property,
  PropertyPurpose,
  PropertyStatus,
  PropertyType,
} from "@/types/property";
import type { InquiryStatus } from "@/types/inquiry";
import type { OwnerType, VerificationStatus } from "@/types/owner";
import type {
  DbFeaturedStatus,
  DbInquiryStatus,
  DbOwnerType,
  DbPropertyPurpose,
  DbPropertyStatus,
  DbPropertyType,
  DbVerificationStatus,
  PropertyRow,
  PublishedPropertyPublicRow,
} from "@/types/supabase";
import { formatPriceCompact } from "@/lib/format";

/* ---------- property type ---------- */

const propertyTypeToLabel: Record<DbPropertyType, PropertyType> = {
  land: "Land",
  house: "House",
  apartment: "Apartment",
  villa: "Villa",
  commercial: "Commercial",
  estate: "Estate",
  beachfront: "Beachfront Property",
  tea_estate: "Tea Estate Land",
  investment: "Investment Property",
};

const propertyTypeToDb = Object.fromEntries(
  Object.entries(propertyTypeToLabel).map(([db, label]) => [label, db])
) as Record<PropertyType, DbPropertyType>;

export const toPropertyTypeLabel = (t: DbPropertyType): PropertyType =>
  propertyTypeToLabel[t];
export const toDbPropertyType = (t: PropertyType): DbPropertyType =>
  propertyTypeToDb[t];

/* ---------- purpose ---------- */

const purposeToLabel: Record<DbPropertyPurpose, PropertyPurpose> = {
  sale: "Sale",
  rent: "Rent",
  lease: "Lease",
};

export const toPurposeLabel = (p: DbPropertyPurpose): PropertyPurpose =>
  purposeToLabel[p];
export const toDbPurpose = (p: PropertyPurpose): DbPropertyPurpose =>
  p.toLowerCase() as DbPropertyPurpose;

/* ---------- property status ---------- */

const statusToLabel: Record<DbPropertyStatus, PropertyStatus> = {
  draft: "Draft",
  pending_review: "Pending Review",
  published: "Published",
  rejected: "Rejected",
  sold: "Sold",
  rented: "Rented",
  archived: "Archived",
};

const statusToDb = Object.fromEntries(
  Object.entries(statusToLabel).map(([db, label]) => [label, db])
) as Record<PropertyStatus, DbPropertyStatus>;

export const toStatusLabel = (s: DbPropertyStatus): PropertyStatus =>
  statusToLabel[s];
export const toDbStatus = (s: PropertyStatus): DbPropertyStatus => statusToDb[s];

/* ---------- featured status ---------- */

const featuredToLabel: Record<DbFeaturedStatus, FeaturedStatus> = {
  not_featured: "Not Featured",
  payment_pending: "Payment Pending",
  payment_sent: "Payment Sent",
  under_review: "Under Review",
  featured_active: "Featured Active",
  featured_rejected: "Featured Rejected",
  featured_expired: "Featured Expired",
};

export const toFeaturedStatusLabel = (s: DbFeaturedStatus): FeaturedStatus =>
  featuredToLabel[s];

/* ---------- inquiry status ---------- */

const inquiryStatusToLabel: Record<DbInquiryStatus, InquiryStatus> = {
  new: "New",
  contacted: "Contacted",
  viewing_scheduled: "Viewing Scheduled",
  negotiating: "Negotiating",
  closed: "Closed",
  lost: "Lost",
};

const inquiryStatusToDb = Object.fromEntries(
  Object.entries(inquiryStatusToLabel).map(([db, label]) => [label, db])
) as Record<InquiryStatus, DbInquiryStatus>;

export const toInquiryStatusLabel = (s: DbInquiryStatus): InquiryStatus =>
  inquiryStatusToLabel[s];
export const toDbInquiryStatus = (s: InquiryStatus): DbInquiryStatus =>
  inquiryStatusToDb[s];

/* ---------- owner ---------- */

const ownerTypeToLabel: Record<DbOwnerType, OwnerType> = {
  individual: "Individual Owner",
  company: "Company",
  estate_owner: "Estate Owner",
};

const ownerTypeToDb = Object.fromEntries(
  Object.entries(ownerTypeToLabel).map(([db, label]) => [label, db])
) as Record<OwnerType, DbOwnerType>;

export const toOwnerTypeLabel = (t: DbOwnerType | null): OwnerType =>
  t ? ownerTypeToLabel[t] : "Individual Owner";
export const toDbOwnerType = (t: OwnerType): DbOwnerType => ownerTypeToDb[t];

const verificationToLabel: Record<DbVerificationStatus, VerificationStatus> = {
  verified: "Verified",
  pending: "Pending",
  unverified: "Unverified",
  rejected: "Unverified",
};

export const toVerificationLabel = (
  s: DbVerificationStatus | null
): VerificationStatus => (s ? verificationToLabel[s] : "Pending");

/* ---------- row → UI Property ---------- */

const EMPTY_LEGAL: LegalChecklist = {
  deedAvailable: false,
  surveyPlanAvailable: false,
  clearTitle: false,
  roadAccess: false,
  electricity: false,
  water: false,
  bankLoanEligible: false,
};

function parseLegalChecklist(value: unknown): LegalChecklist {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return { ...EMPTY_LEGAL, ...(value as Partial<LegalChecklist>) };
  }
  return EMPTY_LEGAL;
}

function parseNearbyPlaces(value: unknown): NearbyPlace[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (v): v is NearbyPlace =>
      !!v && typeof v === "object" && "name" in v && "distance" in v
  );
}

function priceLabelOf(price: number | null, label: string | null): string {
  if (label) return label;
  if (price != null) return formatPriceCompact(Number(price));
  return "Price on request";
}

/** Map a public-view row (plus optional gallery URLs) to the UI Property type. */
export function publicRowToProperty(
  row: PublishedPropertyPublicRow,
  images: string[] = []
): Property {
  const gallery =
    images.length > 0
      ? images
      : row.primary_image_url
        ? [row.primary_image_url]
        : [];
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    type: toPropertyTypeLabel(row.type),
    purpose: toPurposeLabel(row.purpose),
    price: row.price != null ? Number(row.price) : 0,
    priceLabel: priceLabelOf(row.price, row.price_label),
    district: row.district,
    city: row.city,
    addressSummary: row.address_summary ?? `${row.city}, ${row.district}`,
    landSize: row.land_size != null ? Number(row.land_size) : null,
    landUnit: (row.land_unit ?? "Perches") as LandUnit,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    parking: row.parking,
    roadAccess: row.road_access ?? "",
    images: gallery,
    description: row.description ?? row.short_description ?? "",
    features: row.features ?? [],
    amenities: row.amenities ?? [],
    legalChecklist: parseLegalChecklist(row.legal_checklist),
    nearbyPlaces: parseNearbyPlaces(row.nearby_places),
    ownerId: "", // never exposed publicly
    status: toStatusLabel(row.status),
    isFeatured: row.is_featured,
    featuredStatus: toFeaturedStatusLabel(row.featured_status),
    isVerified: row.is_verified,
    createdAt: row.published_at ?? row.created_at,
    views: row.views_count,
    inquiryCount: row.inquiry_count,
  };
}

/** Map a full properties row (owner/admin context) to the UI Property type. */
export function propertyRowToProperty(
  row: PropertyRow,
  images: string[] = []
): Property {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    type: toPropertyTypeLabel(row.type),
    purpose: toPurposeLabel(row.purpose),
    price: row.price != null ? Number(row.price) : 0,
    priceLabel: priceLabelOf(row.price, row.price_label),
    district: row.district,
    city: row.city,
    addressSummary: row.address_summary ?? `${row.city}, ${row.district}`,
    landSize: row.land_size != null ? Number(row.land_size) : null,
    landUnit: (row.land_unit ?? "Perches") as LandUnit,
    bedrooms: row.bedrooms,
    bathrooms: row.bathrooms,
    parking: row.parking,
    roadAccess: row.road_access ?? "",
    images,
    description: row.description ?? row.short_description ?? "",
    features: row.features ?? [],
    amenities: row.amenities ?? [],
    legalChecklist: parseLegalChecklist(row.legal_checklist),
    nearbyPlaces: parseNearbyPlaces(row.nearby_places),
    ownerId: row.owner_id,
    status: toStatusLabel(row.status),
    rejectionReason: row.rejection_reason,
    isFeatured: row.is_featured,
    featuredStatus: toFeaturedStatusLabel(row.featured_status),
    featuredRequestedAt: row.featured_requested_at ?? undefined,
    featuredActivatedAt: row.featured_activated_at ?? undefined,
    featuredExpiresAt: row.featured_expires_at ?? undefined,
    isVerified: row.is_verified,
    createdAt: row.created_at,
    views: row.views_count,
    inquiryCount: row.inquiry_count,
  };
}
