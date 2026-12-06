import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BadgeCheck, Bell, MapPin, ShieldCheck } from "lucide-react";
import { getSessionProfile } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import { propertyRowToProperty, toOwnerTypeLabel } from "@/lib/db/mappers";
import { formatDate } from "@/lib/format";
import type { PropertyRow } from "@/types/supabase";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { OwnerProfileForm } from "@/components/dashboard/OwnerProfileForm";

export const metadata: Metadata = {
  title: "My Profile",
};

const preferences = [
  { label: "Email me when my listing status changes", defaultChecked: true },
  { label: "SMS alerts for new buyer inquiries", defaultChecked: true },
  { label: "Monthly market updates for my districts", defaultChecked: false },
];

const privacySettings = [
  {
    label: "Public owner contact hidden",
    description:
      "Your phone and email never appear on public listings. Buyers see only Nilam Realty Holdings contact details.",
  },
  {
    label: "Inquiries managed by Nilam Realty Holdings",
    description:
      "Our team screens and responds to every buyer inquiry before involving you.",
  },
];

export default async function OwnerProfilePage() {
  const session = await getSessionProfile();
  if (!session?.profile) redirect("/login?redirect=/owner/profile");
  const profile = session.profile;

  const supabase = await createClient();
  const { data: listingRows } = await supabase
    .from("properties")
    .select("*")
    .eq("owner_id", session.userId)
    .order("created_at", { ascending: false });

  const myListings = ((listingRows ?? []) as PropertyRow[]).map((row) =>
    propertyRowToProperty(row)
  );
  const verified = profile.verification_status === "verified";

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-gold-700">Owner Dashboard</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-navy-900 md:text-3xl">
          My Profile
        </h1>
      </div>

      {/* Profile summary */}
      <Card>
        <CardContent className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
          <span className="flex size-20 shrink-0 items-center justify-center rounded-3xl bg-navy-800 text-2xl font-bold text-gold-400">
            {profile.full_name
              .split(" ")
              .map((w) => w[0])
              .slice(0, 2)
              .join("")}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-xl font-bold text-navy-900">{profile.full_name}</h2>
              {verified && (
                <Badge variant="emerald">
                  <BadgeCheck aria-hidden />
                  Verified Owner
                </Badge>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {toOwnerTypeLabel(profile.owner_type)} · Member since{" "}
              {formatDate(profile.created_at)}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {myListings.length} listing{myListings.length === 1 ? "" : "s"}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Personal & contact details (editable, saved to Supabase) */}
        <OwnerProfileForm profile={profile} />

        <div className="space-y-6">
          {/* Privacy settings */}
          <Card>
            <CardHeader className="flex items-center gap-2">
              <ShieldCheck className="size-4.5 text-gold-600" aria-hidden />
              <CardTitle>Privacy Protection</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {privacySettings.map((s) => (
                <div
                  key={s.label}
                  className="flex items-start justify-between gap-4 rounded-xl border border-emerald-100 bg-emerald-50/60 px-4 py-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-navy-900">{s.label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                      {s.description}
                    </p>
                  </div>
                  <Badge variant="emerald" className="shrink-0">
                    Always On
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Preferences */}
          <Card>
            <CardHeader className="flex items-center gap-2">
              <Bell className="size-4.5 text-gold-600" aria-hidden />
              <CardTitle>Account Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {preferences.map((p) => (
                <label
                  key={p.label}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 select-none has-checked:border-navy-300 has-checked:bg-navy-50/50"
                >
                  <input
                    type="checkbox"
                    defaultChecked={p.defaultChecked}
                    className="size-4 accent-navy-700"
                  />
                  {p.label}
                </label>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Submitted listings */}
      <Card>
        <CardHeader>
          <CardTitle>Submitted Listings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {myListings.length === 0 ? (
            <p className="text-sm text-slate-500">
              You haven&apos;t submitted any listings yet.
            </p>
          ) : (
            myListings.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 px-4 py-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy-900">{p.title}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                    <MapPin className="size-3 text-gold-600" aria-hidden />
                    {p.city}, {p.district} · {p.priceLabel}
                  </p>
                </div>
                <StatusBadge status={p.status} />
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
