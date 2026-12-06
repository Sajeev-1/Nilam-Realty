/**
 * Supabase database types for Nilam Realty Holdings.
 *
 * Hand-written to match supabase/migrations/0001_initial_schema.sql.
 * When the Supabase CLI is available, regenerate with:
 *
 *   npx supabase gen types typescript \
 *     --project-id YOUR_PROJECT_ID --schema public > src/types/supabase.ts
 */

export type AppRole = "owner" | "admin";

export type DbOwnerType = "individual" | "company" | "estate_owner";

export type DbVerificationStatus =
  | "unverified"
  | "pending"
  | "verified"
  | "rejected";

export type DbPropertyType =
  | "land"
  | "house"
  | "apartment"
  | "villa"
  | "commercial"
  | "estate"
  | "beachfront"
  | "tea_estate"
  | "investment";

export type DbPropertyPurpose = "sale" | "rent" | "lease";

export type DbPropertyStatus =
  | "draft"
  | "pending_review"
  | "published"
  | "rejected"
  | "sold"
  | "rented"
  | "archived";

export type DbFeaturedStatus =
  | "not_featured"
  | "payment_pending"
  | "payment_sent"
  | "under_review"
  | "featured_active"
  | "featured_rejected"
  | "featured_expired";

export type DbInquiryStatus =
  | "new"
  | "contacted"
  | "viewing_scheduled"
  | "negotiating"
  | "closed"
  | "lost";

export type DbPaymentMethod = "bank_deposit" | "mobile_payment";

type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type ProfileRow = {
  id: string;
  role: AppRole;
  full_name: string;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  owner_type: DbOwnerType | null;
  district: string | null;
  city: string | null;
  address: string | null;
  verification_status: DbVerificationStatus | null;
  public_contact_hidden: boolean | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export type PropertyRow = {
  id: string;
  owner_id: string;
  title: string;
  slug: string;
  type: DbPropertyType;
  purpose: DbPropertyPurpose;
  price: number | null;
  price_label: string | null;
  district: string;
  city: string;
  address_summary: string | null;
  private_address: string | null;
  map_lat: number | null;
  map_lng: number | null;
  land_size: number | null;
  land_unit: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  floors: number | null;
  parking: number | null;
  road_access: string | null;
  road_width: string | null;
  description: string | null;
  short_description: string | null;
  features: string[];
  amenities: string[];
  legal_checklist: Json;
  nearby_places: Json;
  status: DbPropertyStatus;
  rejection_reason: string | null;
  is_verified: boolean;
  is_featured: boolean;
  featured_status: DbFeaturedStatus;
  featured_requested_at: string | null;
  featured_activated_at: string | null;
  featured_expires_at: string | null;
  views_count: number;
  inquiry_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export type PropertyImageRow = {
  id: string;
  property_id: string;
  owner_id: string;
  r2_key: string;
  public_url: string;
  file_name: string | null;
  content_type: string | null;
  size_bytes: number | null;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
  uploaded_by: string | null;
  created_at: string;
}

export type InquiryRow = {
  id: string;
  property_id: string | null;
  buyer_name: string;
  buyer_phone: string;
  buyer_whatsapp: string | null;
  buyer_email: string | null;
  preferred_viewing_date: string | null;
  message: string | null;
  status: DbInquiryStatus;
  assigned_to: string | null;
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

export type FeaturedListingRequestRow = {
  id: string;
  property_id: string;
  owner_id: string;
  amount: number;
  currency: string;
  status: DbFeaturedStatus;
  payment_method: DbPaymentMethod | null;
  payment_reference: string | null;
  payment_screenshot_r2_key: string | null;
  payment_screenshot_url: string | null;
  owner_note: string | null;
  admin_note: string | null;
  rejected_reason: string | null;
  requested_at: string;
  payment_sent_at: string | null;
  verified_by: string | null;
  verified_at: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
}

export type AdminActivityLogRow = {
  id: string;
  admin_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  metadata: Json;
  created_at: string;
}

/** Row shape of the public.published_properties_public view. */
export type PublishedPropertyPublicRow = {
  id: string;
  slug: string;
  title: string;
  type: DbPropertyType;
  purpose: DbPropertyPurpose;
  price: number | null;
  price_label: string | null;
  district: string;
  city: string;
  address_summary: string | null;
  land_size: number | null;
  land_unit: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  parking: number | null;
  road_access: string | null;
  description: string | null;
  short_description: string | null;
  features: string[];
  amenities: string[];
  legal_checklist: Json;
  nearby_places: Json;
  status: DbPropertyStatus;
  is_verified: boolean;
  is_featured: boolean;
  featured_status: DbFeaturedStatus;
  views_count: number;
  inquiry_count: number;
  published_at: string | null;
  created_at: string;
  primary_image_url: string | null;
}

/** Row shape of the public.published_property_images_public view. */
export type PublishedPropertyImagePublicRow = {
  id: string;
  property_id: string;
  public_url: string;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
}

/** Row shape of the public.owner_listing_stats view. */
export type OwnerListingStatsRow = {
  owner_id: string;
  total_listings: number;
  pending_review: number;
  published: number;
  rejected: number;
  sold: number;
  rented: number;
  total_inquiries: number;
  featured_active_count: number;
  total_views: number;
}

type TableDef<Row, Insert, Update> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

type ViewDef<Row> = { Row: Row; Relationships: [] };

export type Database = {
  public: {
    Tables: {
      profiles: TableDef<
        ProfileRow,
        Partial<ProfileRow> & Pick<ProfileRow, "id" | "full_name">,
        Partial<ProfileRow>
      >;
      properties: TableDef<
        PropertyRow,
        Partial<PropertyRow> &
          Pick<
            PropertyRow,
            "owner_id" | "title" | "slug" | "type" | "purpose" | "district" | "city"
          >,
        Partial<PropertyRow>
      >;
      property_images: TableDef<
        PropertyImageRow,
        Partial<PropertyImageRow> &
          Pick<PropertyImageRow, "property_id" | "owner_id" | "r2_key" | "public_url">,
        Partial<PropertyImageRow>
      >;
      inquiries: TableDef<
        InquiryRow,
        Partial<InquiryRow> & Pick<InquiryRow, "buyer_name" | "buyer_phone">,
        Partial<InquiryRow>
      >;
      featured_listing_requests: TableDef<
        FeaturedListingRequestRow,
        Partial<FeaturedListingRequestRow> &
          Pick<FeaturedListingRequestRow, "property_id" | "owner_id">,
        Partial<FeaturedListingRequestRow>
      >;
      admin_activity_logs: TableDef<
        AdminActivityLogRow,
        Partial<AdminActivityLogRow> & Pick<AdminActivityLogRow, "action">,
        Partial<AdminActivityLogRow>
      >;
    };
    Views: {
      published_properties_public: ViewDef<PublishedPropertyPublicRow>;
      published_property_images_public: ViewDef<PublishedPropertyImagePublicRow>;
      owner_listing_stats: ViewDef<OwnerListingStatsRow>;
    };
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
      current_user_role: { Args: Record<string, never>; Returns: AppRole };
      publish_property: { Args: { property_id: string }; Returns: undefined };
      reject_property: {
        Args: { property_id: string; reason: string };
        Returns: undefined;
      };
      activate_featured_listing: {
        Args: { request_id: string };
        Returns: undefined;
      };
      reject_featured_listing: {
        Args: { request_id: string; reason: string };
        Returns: undefined;
      };
      increment_property_views: {
        Args: { property_slug: string };
        Returns: undefined;
      };
    };
    Enums: {
      app_role: AppRole;
      owner_type: DbOwnerType;
      verification_status: DbVerificationStatus;
      property_type: DbPropertyType;
      property_purpose: DbPropertyPurpose;
      property_status: DbPropertyStatus;
      featured_status: DbFeaturedStatus;
      inquiry_status: DbInquiryStatus;
      payment_method: DbPaymentMethod;
    };
    CompositeTypes: Record<string, never>;
  };
}
