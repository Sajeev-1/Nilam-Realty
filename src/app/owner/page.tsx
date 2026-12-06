import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  FileText,
  Lightbulb,
  MessageSquareText,
  PlusCircle,
  Sparkles,
} from "lucide-react";
import { getSessionProfile } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import { propertyRowToProperty, toOwnerTypeLabel } from "@/lib/db/mappers";
import { formatDate } from "@/lib/format";
import type { OwnerListingStatsRow, PropertyRow } from "@/types/supabase";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { FeaturedPromoCard } from "@/components/featured/FeaturedPromoCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { Building2 } from "lucide-react";

const tips = [
  { icon: Camera, text: "Add at least 5 bright, daytime photos — listings with good photos get up to 3× more inquiries." },
  { icon: FileText, text: "Upload your deed and survey plan early. Verified documents earn the trust badge faster." },
  { icon: Sparkles, text: "Mention nearby schools, main roads, and supermarkets — they're the top 3 things buyers ask about." },
];

/** Percentage of key profile fields the owner has filled in. */
function profileCompletion(profile: {
  full_name: string;
  phone: string | null;
  whatsapp: string | null;
  district: string | null;
  city: string | null;
  address: string | null;
}): number {
  const fields = [
    profile.full_name,
    profile.phone,
    profile.whatsapp,
    profile.district,
    profile.city,
    profile.address,
  ];
  const filled = fields.filter((f) => f && f.trim().length > 0).length;
  return Math.round((filled / fields.length) * 100);
}

export default async function OwnerDashboardPage() {
  const session = await getSessionProfile();
  if (!session?.profile) redirect("/login?redirect=/owner");
  const profile = session.profile;

  const supabase = await createClient();
  const [{ data: statsRow }, { data: listingRows }] = await Promise.all([
    supabase
      .from("owner_listing_stats")
      .select("*")
      .eq("owner_id", session.userId)
      .maybeSingle(),
    supabase
      .from("properties")
      .select("*")
      .eq("owner_id", session.userId)
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const stats = (statsRow as OwnerListingStatsRow | null) ?? null;
  const myListings = ((listingRows ?? []) as PropertyRow[]).map((row) =>
    propertyRowToProperty(row)
  );

  // Real review updates in place of the old mocked "messages" feed.
  const reviewUpdates = ((listingRows ?? []) as PropertyRow[])
    .filter((p) => p.status === "rejected" || p.status === "published")
    .slice(0, 3)
    .map((p) => ({
      from: "Nilam Realty Review Team",
      text:
        p.status === "rejected"
          ? `"${p.title}" needs changes: ${p.rejection_reason ?? "please contact our team for details."}`
          : `"${p.title}" is live on the site.`,
      time: formatDate(p.updated_at),
    }));

  const completion = profileCompletion(profile);
  const verified = profile.verification_status === "verified";

  const statCards = [
    {
      label: "Total Listings",
      value: String(stats?.total_listings ?? 0),
      trend: "All time",
      icon: "building",
    },
    {
      label: "Pending Review",
      value: String(stats?.pending_review ?? 0),
      trend: "Avg. review 2 days",
      icon: "clock",
    },
    {
      label: "Published",
      value: String(stats?.published ?? 0),
      trend: "Live on the site",
      icon: "check",
    },
    {
      label: "Inquiries Received",
      value: String(stats?.total_inquiries ?? 0),
      trend: "Handled by our team",
      icon: "mail",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gold-700">Owner Dashboard</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-navy-900 md:text-3xl">
            Welcome back, {profile.full_name.split(" ")[0]}
          </h1>
          <p className="mt-1.5 flex items-center gap-2 text-sm text-slate-500">
            {toOwnerTypeLabel(profile.owner_type)}
            {verified && (
              <Badge variant="emerald">
                <BadgeCheck aria-hidden />
                Verified
              </Badge>
            )}
          </p>
        </div>
        <Button href="/owner/properties/new" variant="gold">
          <PlusCircle aria-hidden />
          Add New Property
        </Button>
      </div>

      {/* Featured Listing promotion */}
      <FeaturedPromoCard />

      {/* Profile completion */}
      {completion < 100 && (
        <Card>
          <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-navy-900">
                Profile completion — {completion}%
              </p>
              <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-400"
                  style={{ width: `${completion}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                Complete your contact details to unlock priority review for new
                listings.
              </p>
            </div>
            <Button href="/owner/profile" variant="outline" size="sm" className="shrink-0">
              Complete Profile
              <ArrowRight aria-hidden />
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <section aria-label="Your listing statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((s, i) => (
          <StatCard key={s.label} {...s} index={i} />
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Recent listings */}
        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>My Recent Listings</CardTitle>
            <Link
              href="/owner/properties"
              className="text-xs font-semibold text-navy-600 hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {myListings.length === 0 ? (
              <EmptyState
                icon={Building2}
                title="No listings yet"
                description="Submit your first property and our team will review and publish it — usually within 2 working days."
                action={
                  <Button href="/owner/properties/new" variant="gold" size="sm">
                    <PlusCircle aria-hidden />
                    Add New Property
                  </Button>
                }
              />
            ) : (
              myListings.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 px-4 py-3.5 transition-colors hover:border-navy-200 hover:bg-navy-50/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy-900">
                      {p.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {p.priceLabel} · {p.city} · Updated {formatDate(p.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span className="hidden text-xs text-slate-400 sm:block tabular-nums">
                      {p.views} views · {p.inquiryCount} inquiries
                    </span>
                    <StatusBadge status={p.status} />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <div className="space-y-6">
          {/* Review updates from admin */}
          <Card>
            <CardHeader className="flex items-center gap-2">
              <MessageSquareText className="size-4.5 text-gold-600" aria-hidden />
              <CardTitle>Updates From Nilam Realty</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {reviewUpdates.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Review updates about your listings will appear here.
                </p>
              ) : (
                reviewUpdates.map((m, i) => (
                  <div key={i} className="border-l-2 border-gold-400 pl-3.5">
                    <p className="text-xs font-bold text-navy-900">{m.from}</p>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{m.text}</p>
                    <p className="mt-1 text-xs text-slate-400">{m.time}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Tips */}
          <Card className="bg-navy-950">
            <CardHeader className="flex items-center gap-2">
              <Lightbulb className="size-4.5 text-gold-400" aria-hidden />
              <CardTitle className="text-white">Tips for Successful Listings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3.5">
              {tips.map((t, i) => (
                <div key={i} className="flex gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-gold-400">
                    <t.icon className="size-4" aria-hidden />
                  </span>
                  <p className="text-sm leading-relaxed text-navy-100">{t.text}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
