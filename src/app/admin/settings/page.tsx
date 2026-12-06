"use client";

import { useState } from "react";
import {
  Bell,
  Building,
  ClipboardCheck,
  Lock,
  Save,
  ShieldCheck,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import {
  COMPANY,
  FEATURED_LISTING_FEE_LABEL,
  FEATURED_LISTING_PAYMENT_DETAILS,
  FEATURED_LISTING_VERIFICATION_TIME,
  FEATURED_LISTING_WHATSAPP,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";

function Toggle({
  label,
  description,
  checked,
  onChange,
  locked = false,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  locked?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-slate-200 px-4 py-3.5">
      <div>
        <p className="text-sm font-semibold text-navy-900">{label}</p>
        {description && (
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
            {description}
          </p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={locked}
        onClick={() => !locked && onChange(!checked)}
        className={cn(
          "relative h-6.5 w-11.5 shrink-0 cursor-pointer rounded-full transition-colors duration-200 disabled:cursor-not-allowed",
          checked ? "bg-emerald-500" : "bg-slate-300",
          locked && "opacity-80"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-5.5 rounded-full bg-white shadow-sm transition-transform duration-200",
            checked && "translate-x-5"
          )}
        />
      </button>
    </div>
  );
}

export default function AdminSettingsPage() {
  const [hideOwnerContact, setHideOwnerContact] = useState(true);
  const [manualApproval, setManualApproval] = useState(true);
  const [docCheck, setDocCheck] = useState(true);
  const [autoExpire, setAutoExpire] = useState(false);
  const [notifyNewInquiry, setNotifyNewInquiry] = useState(true);
  const [notifyNewListing, setNotifyNewListing] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [allowFeaturedRequests, setAllowFeaturedRequests] = useState(true);
  const [showFeaturedOnHome, setShowFeaturedOnHome] = useState(true);
  const [sortFeaturedFirst, setSortFeaturedFirst] = useState(true);

  const save = () =>
    toast.info("Settings are configured via environment variables.", {
      description:
        "Business contact and Featured Listing values come from .env / lib/constants.ts — see docs/production-checklist.md.",
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gold-700">Admin Console</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-navy-900 md:text-3xl">
            Settings
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Company profile, public contact details, and platform policies.
          </p>
        </div>
        <Button variant="gold" onClick={save}>
          <Save aria-hidden />
          Save All Changes
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Company profile */}
        <Card>
          <CardHeader className="flex items-center gap-2">
            <Building className="size-4.5 text-gold-600" aria-hidden />
            <CardTitle>Company Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input label="Company Name" defaultValue={COMPANY.name} />
            <Input label="Tagline" defaultValue={COMPANY.tagline} />
            <Textarea
              label="About (shown in footer & about page)"
              rows={3}
              defaultValue="Verified lands, homes, commercial properties, and estates across Sri Lanka — every inquiry handled by our professional team."
            />
          </CardContent>
        </Card>

        {/* Public contact */}
        <Card>
          <CardHeader className="flex items-center gap-2">
            <ShieldCheck className="size-4.5 text-gold-600" aria-hidden />
            <CardTitle>Public Contact Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Phone" type="tel" defaultValue={COMPANY.phone} />
              <Input label="WhatsApp Number" type="tel" defaultValue={COMPANY.whatsapp} />
            </div>
            <Input label="Email" type="email" defaultValue={COMPANY.email} />
            <Input label="Office Address" defaultValue={COMPANY.address} />
            <p className="rounded-xl bg-sand-100 px-3.5 py-3 text-xs leading-relaxed text-slate-600">
              These are the only contact details ever shown on public listings
              and inquiry cards.
            </p>
          </CardContent>
        </Card>

        {/* Privacy settings */}
        <Card>
          <CardHeader className="flex items-center gap-2">
            <Lock className="size-4.5 text-gold-600" aria-hidden />
            <CardTitle>Owner Privacy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Toggle
              label="Hide owner contact details on public listings"
              description="Enabled by default. Buyers only see Nilam Realty Holdings contact information — owner phone numbers, emails, and exact addresses are never exposed."
              checked={hideOwnerContact}
              onChange={(v) => {
                setHideOwnerContact(v);
                if (!v)
                  toast.warning(
                    "Owner privacy protection is a core policy — disabling it is not recommended.",
                    { description: "The policy stays enforced at the database level." }
                  );
              }}
            />
            <Toggle
              label="Route all buyer inquiries through Nilam Realty"
              description="Inquiries are assigned to staff instead of being forwarded raw to owners."
              checked
              locked
              onChange={() => {}}
            />
          </CardContent>
        </Card>

        {/* Approval settings */}
        <Card>
          <CardHeader className="flex items-center gap-2">
            <ClipboardCheck className="size-4.5 text-gold-600" aria-hidden />
            <CardTitle>Listing Approval</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Toggle
              label="Manual admin approval before publishing"
              description="Every owner submission requires staff review before it goes live."
              checked={manualApproval}
              onChange={setManualApproval}
            />
            <Toggle
              label="Require document check for verified badge"
              description="Deed and survey plan must be sighted before a listing is marked verified."
              checked={docCheck}
              onChange={setDocCheck}
            />
            <Toggle
              label="Auto-expire listings after 90 days"
              description="Owners are prompted to renew stale listings."
              checked={autoExpire}
              onChange={setAutoExpire}
            />
            <Select label="Default review SLA" defaultValue="2 working days">
              <option>1 working day</option>
              <option>2 working days</option>
              <option>3 working days</option>
              <option>5 working days</option>
            </Select>
          </CardContent>
        </Card>

        {/* Featured listing */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex items-center gap-2">
            <Star className="size-4.5 text-gold-600" aria-hidden />
            <CardTitle>Featured Listing Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Input
                label="Featured Listing Fee"
                defaultValue={FEATURED_LISTING_FEE_LABEL}
              />
              <Input
                label="WhatsApp Number"
                type="tel"
                defaultValue={FEATURED_LISTING_WHATSAPP}
              />
              <Input
                label="Verification Time"
                defaultValue={FEATURED_LISTING_VERIFICATION_TIME}
              />
              <Input
                label="Bank Name"
                defaultValue={FEATURED_LISTING_PAYMENT_DETAILS.bankName}
              />
              <Input
                label="Account Name"
                defaultValue={FEATURED_LISTING_PAYMENT_DETAILS.accountName}
              />
              <Input
                label="Account Number"
                defaultValue={FEATURED_LISTING_PAYMENT_DETAILS.accountNumber}
              />
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              <Toggle
                label="Allow owners to request Featured Listing"
                description="Owners can enable the Rs. 1,000 upgrade when submitting a property."
                checked={allowFeaturedRequests}
                onChange={setAllowFeaturedRequests}
              />
              <Toggle
                label="Show Featured properties on homepage"
                description="Featured Active listings fill the homepage Featured Properties section."
                checked={showFeaturedOnHome}
                onChange={setShowFeaturedOnHome}
              />
              <Toggle
                label="Sort Featured listings first by default"
                description="Featured Active listings appear at the top of property search results."
                checked={sortFeaturedFirst}
                onChange={setSortFeaturedFirst}
              />
            </div>
            <p className="rounded-xl bg-sand-100 px-3.5 py-3 text-xs leading-relaxed text-slate-600">
              This is UI-only. In production, connect secure payment verification
              and admin approval workflows.
            </p>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex items-center gap-2">
            <Bell className="size-4.5 text-gold-600" aria-hidden />
            <CardTitle>Notification Preferences</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-3">
            <Toggle
              label="New inquiry alerts"
              description="Notify staff instantly when a buyer inquires."
              checked={notifyNewInquiry}
              onChange={setNotifyNewInquiry}
            />
            <Toggle
              label="New listing submissions"
              description="Alert the review team on every owner submission."
              checked={notifyNewListing}
              onChange={setNotifyNewListing}
            />
            <Toggle
              label="Weekly performance digest"
              description="Email a summary of leads and listings every Monday."
              checked={weeklyDigest}
              onChange={setWeeklyDigest}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
