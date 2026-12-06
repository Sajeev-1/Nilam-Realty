"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock3,
  Eye,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Search,
  Star,
  Tag,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { FeaturedStatus, Property, PropertyStatus } from "@/types/property";
import { COMPANY } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { toDbStatus } from "@/lib/db/mappers";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal, Drawer } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Textarea";
import { Badge } from "@/components/ui/Badge";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { PropertyImage } from "@/components/ui/PropertyImage";
import {
  DataTable,
  DataTableCell,
  DataTableRow,
} from "@/components/dashboard/DataTable";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { FeaturedStatusBadge } from "@/components/featured/FeaturedStatusBadge";
import { PropertyStats } from "@/components/properties/PropertyStats";
import { FeaturePill } from "@/components/ui/FeaturePill";

const STATUS_OPTIONS: PropertyStatus[] = [
  "Draft",
  "Pending Review",
  "Published",
  "Rejected",
  "Sold",
  "Rented",
  "Archived",
];

const FEATURED_STATUS_OPTIONS: FeaturedStatus[] = [
  "Not Featured",
  "Payment Pending",
  "Payment Sent",
  "Under Review",
  "Featured Active",
  "Featured Rejected",
  "Featured Expired",
];

const FEATURED_REJECT_REASONS = [
  "Payment not received",
  "Screenshot unclear",
  "Wrong amount",
  "Other reason",
] as const;

export type AdminPropertyRow = {
  property: Property;
  owner: {
    name: string;
    typeLabel: string;
    phone: string | null;
    email: string | null;
    district: string | null;
    verificationLabel: string;
  };
  featuredRequestId: string | null;
  featuredScreenshotUrl: string | null;
  featuredPaymentReference: string | null;
};

export function AdminPropertiesClient({ rows: allRows }: { rows: AdminPropertyRow[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [featuredFilter, setFeaturedFilter] = useState("");
  const [reviewing, setReviewing] = useState<AdminPropertyRow | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [detail, setDetail] = useState<AdminPropertyRow | null>(null);
  const [previewing, setPreviewing] = useState<AdminPropertyRow | null>(null);
  const [managingFeatured, setManagingFeatured] = useState<AdminPropertyRow | null>(null);
  const [activatingFeatured, setActivatingFeatured] = useState<AdminPropertyRow | null>(null);
  const [rejectingFeatured, setRejectingFeatured] = useState<AdminPropertyRow | null>(null);
  const [featuredRejectReason, setFeaturedRejectReason] = useState<string>(
    FEATURED_REJECT_REASONS[0]
  );
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return allRows.filter(({ property: p, owner }) => {
      if (statusFilter && p.status !== statusFilter) return false;
      if (featuredFilter && p.featuredStatus !== featuredFilter) return false;
      if (!kw) return true;
      return [p.title, p.district, p.city, p.type, owner.name]
        .join(" ")
        .toLowerCase()
        .includes(kw);
    });
  }, [allRows, search, statusFilter, featuredFilter]);

  /* ---------- listing status actions ---------- */

  const approve = async (row: AdminPropertyRow) => {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.rpc("publish_property", {
      property_id: row.property.id,
    });
    setBusy(false);
    if (error) {
      toast.error("Could not publish the listing.", { description: error.message });
      return;
    }
    toast.success(`"${row.property.title}" is now live.`);
    router.refresh();
  };

  const reject = async (row: AdminPropertyRow, reason: string) => {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.rpc("reject_property", {
      property_id: row.property.id,
      reason: reason || "Please contact Nilam Realty Holdings for details.",
    });
    setBusy(false);
    if (error) {
      toast.error("Could not reject the listing.", { description: error.message });
      return;
    }
    toast.success(`"${row.property.title}" marked as Rejected.`, {
      description: "The owner will see your notes.",
    });
    router.refresh();
  };

  const setListingStatus = async (row: AdminPropertyRow, status: PropertyStatus) => {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("properties")
      .update({ status: toDbStatus(status) })
      .eq("id", row.property.id);
    setBusy(false);
    if (error) {
      toast.error(`Could not mark the listing as ${status}.`);
      return;
    }
    toast.success(
      status === "Published"
        ? `"${row.property.title}" is back on the market.`
        : `"${row.property.title}" marked as ${status}.`
    );
    router.refresh();
  };

  /** Toggle Sold/Rented: closed listings go back to Published on second click. */
  const toggleSold = (row: AdminPropertyRow) => {
    const { property: p } = row;
    const isClosed = p.status === "Sold" || p.status === "Rented";
    const closedStatus: PropertyStatus = p.purpose === "Rent" ? "Rented" : "Sold";
    return setListingStatus(row, isClosed ? "Published" : closedStatus);
  };

  /* ---------- featured actions ---------- */

  const activateFeatured = async (row: AdminPropertyRow) => {
    setBusy(true);
    const supabase = createClient();

    if (row.featuredRequestId) {
      const { error } = await supabase.rpc("activate_featured_listing", {
        request_id: row.featuredRequestId,
      });
      setBusy(false);
      if (error) {
        toast.error("Could not activate the Featured Listing.", {
          description: error.message,
        });
        return;
      }
    } else {
      // No open request — direct admin activation (e.g. internal listings).
      const now = new Date();
      const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const { error } = await supabase
        .from("properties")
        .update({
          is_featured: true,
          featured_status: "featured_active",
          featured_activated_at: now.toISOString(),
          featured_expires_at: expires.toISOString(),
        })
        .eq("id", row.property.id);
      setBusy(false);
      if (error) {
        toast.error("Could not activate the Featured Listing.");
        return;
      }
    }

    toast.success("Featured Listing activated for 30 days.");
    router.refresh();
  };

  const rejectFeatured = async (row: AdminPropertyRow, reason: string) => {
    setBusy(true);
    const supabase = createClient();

    if (row.featuredRequestId) {
      const { error } = await supabase.rpc("reject_featured_listing", {
        request_id: row.featuredRequestId,
        reason,
      });
      setBusy(false);
      if (error) {
        toast.error("Could not reject the request.", { description: error.message });
        return;
      }
    } else {
      const { error } = await supabase
        .from("properties")
        .update({ is_featured: false, featured_status: "featured_rejected" })
        .eq("id", row.property.id);
      setBusy(false);
      if (error) {
        toast.error("Could not reject the request.");
        return;
      }
    }

    toast.success("Featured Listing request rejected.", { description: reason });
    router.refresh();
  };

  const setFeaturedTo = async (
    row: AdminPropertyRow,
    dbStatus: "under_review" | "featured_expired"
  ) => {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("properties")
      .update({
        featured_status: dbStatus,
        ...(dbStatus === "featured_expired" ? { is_featured: false } : {}),
      })
      .eq("id", row.property.id);
    if (!error && row.featuredRequestId && dbStatus === "under_review") {
      await supabase
        .from("featured_listing_requests")
        .update({ status: "under_review" })
        .eq("id", row.featuredRequestId);
    }
    setBusy(false);
    if (error) {
      toast.error("Could not update the featured status.");
      return;
    }
    toast.success(
      dbStatus === "under_review"
        ? "Marked as Under Review."
        : "Featured Listing expired."
    );
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-gold-700">Admin Console</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-navy-900 md:text-3xl">
          Property Management
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Review, approve, and manage every listing on the platform.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <Input
            aria-label="Search properties"
            placeholder="Search by title, owner, district…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="sm:w-52"
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
        <Select
          aria-label="Filter by featured status"
          value={featuredFilter}
          onChange={(e) => setFeaturedFilter(e.target.value)}
          className="sm:w-52"
        >
          <option value="">All featured statuses</option>
          {FEATURED_STATUS_OPTIONS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
      </div>

      <DataTable
        headers={[
          "Property",
          "Owner",
          "District",
          "Type",
          "Price",
          "Status",
          "Featured",
          "Inquiries",
          "Created",
          "Actions",
        ]}
      >
        {rows.map((row) => {
          const { property: p, owner } = row;
          return (
            <DataTableRow key={p.id}>
              <DataTableCell>
                <p className="max-w-56 truncate text-sm font-semibold text-navy-900">
                  {p.title}
                </p>
                <p className="text-xs text-slate-500">{p.city}</p>
              </DataTableCell>
              <DataTableCell>
                <button
                  type="button"
                  onClick={() => setDetail(row)}
                  className="cursor-pointer text-sm font-medium text-navy-600 hover:underline"
                >
                  {owner.name}
                </button>
              </DataTableCell>
              <DataTableCell>
                <span className="text-sm text-slate-600">{p.district}</span>
              </DataTableCell>
              <DataTableCell>
                <Badge variant="navy">{p.type}</Badge>
              </DataTableCell>
              <DataTableCell>
                <span className="text-sm font-semibold text-navy-900 tabular-nums">
                  {p.priceLabel}
                </span>
              </DataTableCell>
              <DataTableCell>
                <StatusBadge status={p.status} />
              </DataTableCell>
              <DataTableCell>
                <FeaturedStatusBadge status={p.featuredStatus} />
              </DataTableCell>
              <DataTableCell>
                <span className="text-sm text-slate-600 tabular-nums">
                  {p.inquiryCount}
                </span>
              </DataTableCell>
              <DataTableCell>
                <span className="text-sm text-slate-500">{formatDate(p.createdAt)}</span>
              </DataTableCell>
              <DataTableCell>
                <div className="flex items-center gap-1">
                  {p.status === "Published" ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`View ${p.title}`}
                      title="View live listing"
                      href={`/properties/${p.slug}`}
                    >
                      <Eye aria-hidden />
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Preview ${p.title}`}
                      title="Preview listing"
                      onClick={() => setPreviewing(row)}
                    >
                      <Eye aria-hidden />
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Review ${p.title}`}
                    onClick={() => {
                      setRejectReason("");
                      setReviewing(row);
                    }}
                  >
                    <BadgeCheck aria-hidden />
                    Review
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={
                      p.status === "Sold" || p.status === "Rented"
                        ? `Put ${p.title} back on the market`
                        : `Mark ${p.title} as ${p.purpose === "Rent" ? "rented" : "sold"}`
                    }
                    title={
                      p.status === "Sold" || p.status === "Rented"
                        ? "Back on the market"
                        : p.purpose === "Rent"
                          ? "Mark as Rented"
                          : "Mark as Sold"
                    }
                    disabled={busy}
                    className={
                      p.status === "Sold" || p.status === "Rented"
                        ? "bg-navy-50 text-navy-900"
                        : undefined
                    }
                    onClick={() => toggleSold(row)}
                  >
                    <Tag aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Manage featured listing for ${p.title}`}
                    className="text-gold-700 hover:bg-gold-50"
                    onClick={() => setManagingFeatured(row)}
                  >
                    <Star aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Edit ${p.title}`}
                    title="Edit listing"
                    href={`/admin/properties/${p.id}/edit`}
                  >
                    <Pencil aria-hidden />
                  </Button>
                </div>
              </DataTableCell>
            </DataTableRow>
          );
        })}
      </DataTable>
      {rows.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500">
          No properties match your search.
        </p>
      )}

      {/* Approval modal */}
      <Modal
        open={reviewing !== null}
        onClose={() => setReviewing(null)}
        title={reviewing ? `Review: ${reviewing.property.title}` : undefined}
      >
        {reviewing && (
          <div className="space-y-5">
            <div className="rounded-xl bg-sand-100 px-4 py-3 text-sm text-slate-600">
              <p>
                <span className="font-semibold text-navy-900">
                  {reviewing.property.priceLabel}
                </span>{" "}
                · {reviewing.property.type} · {reviewing.property.city},{" "}
                {reviewing.property.district}
              </p>
              <p className="mt-1 text-xs">
                Owner: {reviewing.owner.name} · Current status:{" "}
                {reviewing.property.status}
              </p>
            </div>

            <Textarea
              label="Rejection reason / notes to owner"
              placeholder="Only required when rejecting or requesting details…"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              rows={3}
            />

            <div className="grid gap-2.5 sm:grid-cols-3">
              <Button
                variant="primary"
                disabled={busy}
                onClick={async () => {
                  await approve(reviewing);
                  setReviewing(null);
                }}
              >
                {busy ? (
                  <Loader2 className="animate-spin" aria-hidden />
                ) : (
                  <CheckCircle2 aria-hidden />
                )}
                Approve
              </Button>
              <Button
                variant="danger"
                disabled={busy}
                onClick={async () => {
                  await reject(reviewing, rejectReason);
                  setReviewing(null);
                }}
              >
                <XCircle aria-hidden />
                Reject
              </Button>
              <Button
                variant="outline"
                disabled={busy}
                onClick={async () => {
                  await reject(
                    reviewing,
                    rejectReason || "Please provide more details and resubmit."
                  );
                  setReviewing(null);
                }}
              >
                <Mail aria-hidden />
                Request Details
              </Button>
            </div>
            <p className="text-xs text-slate-400">
              &ldquo;Request Details&rdquo; returns the listing to the owner with your
              notes so they can update and resubmit it.
            </p>
          </div>
        )}
      </Modal>

      {/* Featured listing management */}
      <Modal
        open={managingFeatured !== null}
        onClose={() => setManagingFeatured(null)}
        title={
          managingFeatured ? `Featured: ${managingFeatured.property.title}` : undefined
        }
      >
        {managingFeatured && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3 rounded-xl bg-sand-100 px-4 py-3">
              <span className="text-sm font-medium text-slate-600">
                Current featured status
              </span>
              <FeaturedStatusBadge status={managingFeatured.property.featuredStatus} />
            </div>

            {managingFeatured.featuredPaymentReference && (
              <p className="text-sm text-slate-600">
                Payment reference:{" "}
                <span className="font-mono text-xs font-semibold text-navy-800">
                  {managingFeatured.featuredPaymentReference}
                </span>
              </p>
            )}

            {managingFeatured.featuredScreenshotUrl ? (
              <div>
                <p className="mb-1.5 text-xs font-bold tracking-wide text-slate-400 uppercase">
                  Payment Screenshot
                </p>
                <a
                  href={managingFeatured.featuredScreenshotUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block overflow-hidden rounded-xl border border-slate-200"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin review of an R2-hosted upload */}
                  <img
                    src={managingFeatured.featuredScreenshotUrl}
                    alt={`Payment screenshot for ${managingFeatured.property.title}`}
                    className="max-h-72 w-full object-contain bg-slate-50"
                  />
                </a>
                <p className="mt-1 text-xs text-slate-400">Click to open full size.</p>
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-500">
                No payment screenshot has been submitted for this listing yet.
              </p>
            )}

            <div className="grid gap-2.5 sm:grid-cols-2">
              {managingFeatured.property.featuredStatus !== "Featured Active" && (
                <Button
                  variant="gold"
                  disabled={busy}
                  onClick={() => {
                    setActivatingFeatured(managingFeatured);
                    setManagingFeatured(null);
                  }}
                >
                  <Star aria-hidden />
                  Activate Featured
                </Button>
              )}
              {(managingFeatured.property.featuredStatus === "Payment Pending" ||
                managingFeatured.property.featuredStatus === "Payment Sent" ||
                managingFeatured.property.featuredStatus === "Featured Requested") && (
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={async () => {
                    await setFeaturedTo(managingFeatured, "under_review");
                    setManagingFeatured(null);
                  }}
                >
                  <BadgeCheck aria-hidden />
                  Mark Under Review
                </Button>
              )}
              {managingFeatured.property.featuredStatus === "Featured Active" && (
                <Button
                  variant="outline"
                  disabled={busy}
                  onClick={async () => {
                    await setFeaturedTo(managingFeatured, "featured_expired");
                    setManagingFeatured(null);
                  }}
                >
                  <Clock3 aria-hidden />
                  Expire Featured
                </Button>
              )}
              {managingFeatured.property.featuredStatus !== "Featured Rejected" &&
                managingFeatured.property.featuredStatus !== "Not Featured" && (
                  <Button
                    variant="danger"
                    disabled={busy}
                    onClick={() => {
                      setFeaturedRejectReason(FEATURED_REJECT_REASONS[0]);
                      setRejectingFeatured(managingFeatured);
                      setManagingFeatured(null);
                    }}
                  >
                    <XCircle aria-hidden />
                    Reject Featured
                  </Button>
                )}
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Featured activations run for 30 days and appear at the top of
              search results and the homepage.
            </p>
          </div>
        )}
      </Modal>

      {/* Activate featured confirmation */}
      <Modal
        open={activatingFeatured !== null}
        onClose={() => setActivatingFeatured(null)}
        title="Activate Featured Listing?"
      >
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-slate-600">
            The listing will be featured for 30 days — top of search results
            and the homepage Featured Properties section.
          </p>
          {activatingFeatured && (
            <p className="rounded-xl bg-sand-100 px-4 py-3 text-sm font-semibold text-navy-900">
              {activatingFeatured.property.title}
            </p>
          )}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Button variant="outline" onClick={() => setActivatingFeatured(null)}>
              Cancel
            </Button>
            <Button
              variant="gold"
              disabled={busy}
              onClick={async () => {
                if (activatingFeatured) await activateFeatured(activatingFeatured);
                setActivatingFeatured(null);
              }}
            >
              {busy ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : (
                <Star aria-hidden />
              )}
              Activate Featured
            </Button>
          </div>
        </div>
      </Modal>

      {/* Reject featured with reason */}
      <Modal
        open={rejectingFeatured !== null}
        onClose={() => setRejectingFeatured(null)}
        title="Reject Featured Request"
      >
        <div className="space-y-4">
          {rejectingFeatured && (
            <p className="rounded-xl bg-sand-100 px-4 py-3 text-sm font-semibold text-navy-900">
              {rejectingFeatured.property.title}
            </p>
          )}
          <Select
            label="Reason"
            value={featuredRejectReason}
            onChange={(e) => setFeaturedRejectReason(e.target.value)}
          >
            {FEATURED_REJECT_REASONS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </Select>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Button variant="outline" onClick={() => setRejectingFeatured(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={busy}
              onClick={async () => {
                if (rejectingFeatured)
                  await rejectFeatured(rejectingFeatured, featuredRejectReason);
                setRejectingFeatured(null);
              }}
            >
              <XCircle aria-hidden />
              Reject Request
            </Button>
          </div>
        </div>
      </Modal>

      {/* Owner contact drawer — admin only */}
      <Drawer
        open={detail !== null}
        onClose={() => setDetail(null)}
        title={detail ? detail.property.title : undefined}
      >
        {detail && <OwnerContactPanel row={detail} />}
      </Drawer>

      {/* Listing preview — for properties not yet live on the public site */}
      <Drawer
        open={previewing !== null}
        onClose={() => setPreviewing(null)}
        title={previewing ? previewing.property.title : undefined}
        className="max-w-xl"
      >
        {previewing && <PropertyPreviewPanel row={previewing} />}
      </Drawer>
    </div>
  );
}

const LEGAL_CHECKLIST_LABELS: Record<string, string> = {
  deedAvailable: "Deed Available",
  surveyPlanAvailable: "Survey Plan Available",
  clearTitle: "Clear Title",
  buildingApproval: "Building Approval",
  cocAvailable: "COC Available",
  bankLoanEligible: "Bank Loan Eligible",
  roadAccess: "Road Access",
  electricity: "Electricity",
  water: "Water",
};

/** Read-only listing preview for admins — used when a property isn't
 *  published yet, so there is no public URL to open. */
function PropertyPreviewPanel({ row }: { row: AdminPropertyRow }) {
  const { property: p } = row;
  const [cover, ...rest] = p.images;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={p.status} />
        <FeaturedStatusBadge status={p.featuredStatus} />
        <Badge variant="navy">{p.type}</Badge>
        <Badge variant="gold">For {p.purpose}</Badge>
      </div>

      <PropertyImage
        src={cover}
        alt={p.title}
        className="aspect-video w-full rounded-2xl"
      />
      {rest.length > 0 && (
        <div className="grid grid-cols-4 gap-2">
          {rest.slice(0, 4).map((url, i) => (
            <PropertyImage
              key={i}
              src={url}
              alt={`${p.title} photo ${i + 2}`}
              className="aspect-square rounded-xl"
            />
          ))}
        </div>
      )}

      <div>
        <PriceDisplay price={p.price} purpose={p.purpose} size="lg" />
        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
          <MapPin className="size-3.5 text-gold-600" aria-hidden />
          {p.addressSummary}
        </p>
      </div>

      <PropertyStats property={p} />

      {p.description && (
        <section aria-label="Description">
          <p className="mb-1.5 text-xs font-bold tracking-wide text-slate-400 uppercase">
            Description
          </p>
          <p className="text-sm leading-relaxed text-slate-600">{p.description}</p>
        </section>
      )}

      {p.amenities.length > 0 && (
        <section aria-label="Amenities">
          <p className="mb-1.5 text-xs font-bold tracking-wide text-slate-400 uppercase">
            Amenities
          </p>
          <div className="flex flex-wrap gap-2">
            {p.amenities.map((a) => (
              <FeaturePill key={a} label={a} icon={Check} />
            ))}
          </div>
        </section>
      )}

      <section aria-label="Legal and documents">
        <p className="mb-1.5 text-xs font-bold tracking-wide text-slate-400 uppercase">
          Legal &amp; Documentation
        </p>
        <dl className="grid gap-2 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">
          {Object.entries(p.legalChecklist).map(([key, ok]) => (
            <div key={key} className="flex items-center gap-2 text-sm">
              {ok ? (
                <span className="flex size-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Check className="size-3" aria-hidden />
                </span>
              ) : (
                <span className="flex size-5 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <X className="size-3" aria-hidden />
                </span>
              )}
              <dt className={ok ? "font-medium text-slate-700" : "text-slate-400"}>
                {LEGAL_CHECKLIST_LABELS[key] ?? key}
              </dt>
            </div>
          ))}
        </dl>
      </section>

      {p.status === "Rejected" && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          Rejected — the owner sees this listing marked for changes.
        </p>
      )}
      <p className="text-xs leading-relaxed text-slate-400">
        This listing is not live yet, so there is no public URL. Use Edit to
        make changes, or Review to approve/reject it.
      </p>

      <Button href={`/admin/properties/${p.id}/edit`} variant="gold" className="w-full">
        <Pencil aria-hidden />
        Edit Listing
      </Button>
    </div>
  );
}

function OwnerContactPanel({ row }: { row: AdminPropertyRow }) {
  const { property, owner } = row;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <StatusBadge status={property.status} />
        <span className="text-xs text-slate-400">
          Listed {formatDate(property.createdAt)}
        </span>
      </div>

      {/* Owner contact — visible to admin only */}
      <section
        aria-label="Owner contact details"
        className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5"
      >
        <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-amber-700 uppercase">
          <Lock className="size-3.5" aria-hidden />
          Owner contact — internal only
        </p>
        <p className="mt-3 text-base font-bold text-navy-900">{owner.name}</p>
        <p className="text-xs text-slate-500">
          {owner.typeLabel}
          {owner.district ? ` · ${owner.district} District` : ""} ·{" "}
          {owner.verificationLabel}
        </p>
        <div className="mt-4 space-y-2 text-sm">
          {owner.phone && (
            <a
              href={`tel:${owner.phone.replace(/\s/g, "")}`}
              className="flex items-center gap-2.5 font-medium text-slate-700 hover:text-navy-700"
            >
              <Phone className="size-4 text-amber-600" aria-hidden />
              {owner.phone}
            </a>
          )}
          {owner.email && (
            <a
              href={`mailto:${owner.email}`}
              className="flex items-center gap-2.5 font-medium text-slate-700 hover:text-navy-700"
            >
              <Mail className="size-4 text-amber-600" aria-hidden />
              {owner.email}
            </a>
          )}
          {!owner.phone && !owner.email && (
            <p className="text-xs text-slate-500">No contact details on file.</p>
          )}
        </div>
      </section>

      {/* Public preview */}
      <section aria-label="Public contact preview">
        <p className="text-xs font-bold tracking-wide text-slate-400 uppercase">
          What the public sees
        </p>
        <div className="mt-2.5 rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-semibold text-navy-900">
            Managed by Nilam Realty Holdings
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Verified Owner · Owner details protected
          </p>
          <div className="mt-3 space-y-1.5 text-sm text-slate-600">
            <p className="flex items-center gap-2">
              <Phone className="size-3.5 text-navy-600" aria-hidden />
              {COMPANY.phone}
            </p>
            <p className="flex items-center gap-2">
              <Mail className="size-3.5 text-navy-600" aria-hidden />
              {COMPANY.email}
            </p>
          </div>
        </div>
      </section>

      <p className="text-xs leading-relaxed text-slate-400">
        Owner details are never shown on public pages. All buyer inquiries are
        routed through Nilam Realty Holdings.
      </p>
    </div>
  );
}
