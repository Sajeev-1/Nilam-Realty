import "server-only";
import { createClient } from "@/lib/supabase/server";
import {
  toFeaturedStatusLabel,
  toPropertyTypeLabel,
} from "@/lib/db/mappers";
import { formatRelative } from "@/lib/format";
import type {
  FeaturedListingRequestRow,
  InquiryRow,
  ProfileRow,
  PropertyImageRow,
  PropertyRow,
} from "@/types/supabase";
import type { AdminFeaturedRequestItem } from "@/components/featured/AdminFeaturedRequests";

/**
 * Admin-console data access. All queries run with the signed-in admin's
 * session; RLS grants admins full visibility (including owner contact).
 */

export async function fetchAdminProperties(): Promise<{
  properties: PropertyRow[];
  ownersById: Map<string, ProfileRow>;
}> {
  const supabase = await createClient();
  const [{ data: properties }, { data: owners }] = await Promise.all([
    supabase.from("properties").select("*").order("created_at", { ascending: false }),
    supabase.from("profiles").select("*"),
  ]);

  const ownersById = new Map<string, ProfileRow>(
    ((owners ?? []) as ProfileRow[]).map((o) => [o.id, o])
  );
  return { properties: (properties ?? []) as PropertyRow[], ownersById };
}

/** All property photos, grouped by property_id (primary first, then sort_order). */
export async function fetchAdminPropertyImagesMap(): Promise<Map<string, string[]>> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("property_images")
    .select("property_id, public_url, is_primary, sort_order")
    .order("is_primary", { ascending: false })
    .order("sort_order", { ascending: true });

  const map = new Map<string, string[]>();
  for (const row of (data ?? []) as Pick<
    PropertyImageRow,
    "property_id" | "public_url" | "is_primary" | "sort_order"
  >[]) {
    const list = map.get(row.property_id) ?? [];
    list.push(row.public_url);
    map.set(row.property_id, list);
  }
  return map;
}

export async function fetchAdminInquiries(): Promise<InquiryRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false });
  return (data ?? []) as InquiryRow[];
}

export async function fetchAdminOwners(): Promise<ProfileRow[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "owner")
    .order("created_at", { ascending: false });
  return (data ?? []) as ProfileRow[];
}

/** Featured requests joined (in app code) with property + owner context. */
export async function fetchAdminFeaturedRequests(): Promise<AdminFeaturedRequestItem[]> {
  const supabase = await createClient();
  const [{ data: requests }, { properties, ownersById }] = await Promise.all([
    supabase
      .from("featured_listing_requests")
      .select("*")
      .order("created_at", { ascending: false }),
    fetchAdminProperties(),
  ]);

  const propertiesById = new Map(properties.map((p) => [p.id, p]));

  return ((requests ?? []) as FeaturedListingRequestRow[]).flatMap((req) => {
    const property = propertiesById.get(req.property_id);
    if (!property) return [];
    const owner = ownersById.get(req.owner_id);
    return [
      {
        id: req.id,
        status: toFeaturedStatusLabel(req.status),
        paymentMethod:
          req.payment_method === "bank_deposit"
            ? "Bank Deposit"
            : req.payment_method === "mobile_payment"
              ? "Mobile Payment"
              : null,
        paymentReference: req.payment_reference,
        screenshotUrl: req.payment_screenshot_url,
        requestedAt: req.requested_at,
        propertyId: property.id,
        propertyTitle: property.title,
        propertySlug: property.slug,
        propertyPublished: property.status === "published",
        propertyPriceLabel: property.price_label ?? "—",
        propertyCity: property.city,
        ownerName: owner?.full_name ?? "—",
      },
    ];
  });
}

/* ---------- dashboard aggregates ---------- */

export type AdminDashboardData = {
  stats: { label: string; value: string; trend?: string; trendUp?: boolean; icon?: string }[];
  inquiriesByMonth: { month: string; count: number }[];
  listingsByDistrict: { district: string; count: number }[];
  propertyTypeDistribution: { type: string; percentage: number }[];
  topDistricts: { district: string; leads: number; change: string }[];
  ownerActivity: { owner: string; action: string; time: string }[];
  recentInquiries: (InquiryRow & { propertyTitle: string })[];
  pendingApprovals: {
    id: string;
    title: string;
    ownerName: string;
    priceLabel: string;
    createdAt: string;
    status: PropertyRow["status"];
  }[];
};

export async function fetchAdminDashboard(): Promise<AdminDashboardData> {
  const supabase = await createClient();
  const [{ properties, ownersById }, inquiries, { count: featuredCount }] =
    await Promise.all([
      fetchAdminProperties(),
      fetchAdminInquiries(),
      supabase
        .from("featured_listing_requests")
        .select("id", { count: "exact", head: true })
        .in("status", ["payment_pending", "payment_sent", "under_review"]),
    ]);

  const published = properties.filter((p) => p.status === "published");
  const pending = properties.filter((p) => p.status === "pending_review");
  const owners = [...ownersById.values()].filter((o) => o.role === "owner");

  const monthKey = (iso: string) =>
    new Date(iso).toLocaleDateString("en-GB", { month: "short" });
  const now = new Date();
  const months: string[] = [];
  for (let i = 5; i >= 0; i--) {
    months.push(
      new Date(now.getFullYear(), now.getMonth() - i, 1).toLocaleDateString(
        "en-GB",
        { month: "short" }
      )
    );
  }
  const inquiriesByMonth = months.map((month) => ({
    month,
    count: inquiries.filter((i) => monthKey(i.created_at) === month).length,
  }));

  const byDistrict = new Map<string, number>();
  for (const p of published) {
    byDistrict.set(p.district, (byDistrict.get(p.district) ?? 0) + 1);
  }
  const listingsByDistrict = [...byDistrict.entries()]
    .map(([district, count]) => ({ district, count }))
    .sort((a, b) => b.count - a.count);

  const byType = new Map<string, number>();
  for (const p of properties) {
    const label = toPropertyTypeLabel(p.type);
    byType.set(label, (byType.get(label) ?? 0) + 1);
  }
  const propertyTypeDistribution = [...byType.entries()]
    .map(([type, count]) => ({
      type,
      percentage: properties.length
        ? Math.round((count / properties.length) * 100)
        : 0,
    }))
    .sort((a, b) => b.percentage - a.percentage);

  const leadsByDistrict = new Map<string, number>();
  for (const p of properties) {
    leadsByDistrict.set(
      p.district,
      (leadsByDistrict.get(p.district) ?? 0) + p.inquiry_count
    );
  }
  const topDistricts = [...leadsByDistrict.entries()]
    .map(([district, leads]) => ({ district, leads, change: "" }))
    .sort((a, b) => b.leads - a.leads)
    .slice(0, 4);

  const ownerActivity = properties.slice(0, 5).map((p) => ({
    owner: ownersById.get(p.owner_id)?.full_name ?? "An owner",
    action:
      p.status === "pending_review"
        ? `submitted ${p.title} for review`
        : p.status === "published"
          ? `has ${p.title} live on the site`
          : `updated ${p.title}`,
    time: formatRelative(p.updated_at, new Date()),
  }));

  const propertiesById = new Map(properties.map((p) => [p.id, p]));
  const recentInquiries = inquiries.slice(0, 6).map((i) => ({
    ...i,
    propertyTitle: i.property_id
      ? propertiesById.get(i.property_id)?.title ?? "—"
      : "General inquiry",
  }));

  const pendingApprovals = properties
    .filter((p) => p.status === "pending_review" || p.status === "draft")
    .slice(0, 6)
    .map((p) => ({
      id: p.id,
      title: p.title,
      ownerName: ownersById.get(p.owner_id)?.full_name ?? "—",
      priceLabel: p.price_label ?? "—",
      createdAt: p.created_at,
      status: p.status,
    }));

  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const newThisMonth = (rows: { created_at: string }[]) =>
    rows.filter((r) => r.created_at >= monthStart).length;

  const stats = [
    {
      label: "Total Properties",
      value: String(properties.length),
      trend: `+${newThisMonth(properties)} this month`,
      trendUp: true,
      icon: "building",
    },
    {
      label: "Pending Approvals",
      value: String(pending.length),
      trend: pending.length > 0 ? "Awaiting review" : "All clear",
      trendUp: pending.length === 0,
      icon: "clock",
    },
    {
      label: "Published Listings",
      value: String(published.length),
      trend: "Live on the site",
      trendUp: true,
      icon: "check",
    },
    {
      label: "New Inquiries",
      value: String(newThisMonth(inquiries)),
      trend: "This month",
      trendUp: true,
      icon: "mail",
    },
    {
      label: "Registered Owners",
      value: String(owners.length),
      trend: `+${newThisMonth(owners)} this month`,
      trendUp: true,
      icon: "users",
    },
    {
      label: "Featured Requests",
      value: String(featuredCount ?? 0),
      trend: "Awaiting payment verification",
      trendUp: false,
      icon: "star",
    },
  ];

  return {
    stats,
    inquiriesByMonth,
    listingsByDistrict,
    propertyTypeDistribution,
    topDistricts,
    ownerActivity,
    recentInquiries,
    pendingApprovals,
  };
}
