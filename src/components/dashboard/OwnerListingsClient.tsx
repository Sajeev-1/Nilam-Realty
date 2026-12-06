"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  CircleAlert,
  Clock,
  Copy,
  CreditCard,
  Eye,
  Loader2,
  MailQuestion,
  Pencil,
  PlusCircle,
  RotateCcw,
  SendHorizonal,
  Star,
  Building2,
} from "lucide-react";
import { toast } from "sonner";
import type { Property } from "@/types/property";
import { createClient } from "@/lib/supabase/client";
import { featuredPaymentReference, propertySlug } from "@/lib/slug";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  DataTable,
  DataTableCell,
  DataTableRow,
} from "@/components/dashboard/DataTable";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { FeaturedStatusBadge } from "@/components/featured/FeaturedStatusBadge";
import { FeaturedUpgradeModal } from "@/components/featured/FeaturedUpgradeModal";

export type OwnerListing = {
  property: Property;
  featuredRequestId: string | null;
  featuredReference: string | null;
};

type ModalTarget = {
  property: Property;
  requestId: string;
  reference: string;
};

export function OwnerListingsClient({
  listings,
  userId,
}: {
  listings: OwnerListing[];
  userId: string;
}) {
  const router = useRouter();
  const [modalTarget, setModalTarget] = useState<ModalTarget | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  /** Create a featured request (or reopen after reject/expiry) and show payment instructions. */
  const activateFeatured = async (property: Property) => {
    setBusyId(property.id);
    const supabase = createClient();
    const reference = featuredPaymentReference();

    const { data: request, error } = await supabase
      .from("featured_listing_requests")
      .insert({
        property_id: property.id,
        owner_id: userId,
        amount: 1000,
        currency: "LKR",
        status: "payment_pending",
        payment_reference: reference,
      })
      .select("id")
      .single();

    if (error || !request) {
      setBusyId(null);
      toast.error("Could not start the Featured Listing request.", {
        description: "Please try again in a moment.",
      });
      return;
    }

    await supabase
      .from("properties")
      .update({
        featured_status: "payment_pending",
        featured_requested_at: new Date().toISOString(),
      })
      .eq("id", property.id);

    setBusyId(null);
    setModalTarget({ property, requestId: request.id, reference });
    router.refresh();
  };

  /** Move a draft/rejected listing into the review queue. */
  const submitForReview = async (property: Property) => {
    setBusyId(property.id);
    const supabase = createClient();
    const { error } = await supabase
      .from("properties")
      .update({ status: "pending_review", rejection_reason: null })
      .eq("id", property.id);
    setBusyId(null);

    if (error) {
      toast.error("Could not submit the listing for review.");
      return;
    }
    toast.success("Submitted for review.", {
      description: "Nilam Realty Holdings will review your listing shortly.",
    });
    router.refresh();
  };

  /** Copy a listing's details into a new draft — photos are not copied. */
  const duplicateListing = async (property: Property) => {
    setBusyId(property.id);
    const supabase = createClient();

    const { data: original, error: fetchError } = await supabase
      .from("properties")
      .select("*")
      .eq("id", property.id)
      .single();

    if (fetchError || !original) {
      setBusyId(null);
      toast.error("Could not duplicate the listing.");
      return;
    }

    const { error: insertError } = await supabase.from("properties").insert({
      owner_id: original.owner_id,
      title: `${original.title} (Copy)`,
      slug: propertySlug(original.title),
      type: original.type,
      purpose: original.purpose,
      price: original.price,
      price_label: original.price_label,
      district: original.district,
      city: original.city,
      address_summary: original.address_summary,
      private_address: original.private_address,
      map_lat: original.map_lat,
      map_lng: original.map_lng,
      land_size: original.land_size,
      land_unit: original.land_unit,
      bedrooms: original.bedrooms,
      bathrooms: original.bathrooms,
      floors: original.floors,
      parking: original.parking,
      road_access: original.road_access,
      road_width: original.road_width,
      description: original.description,
      short_description: original.short_description,
      features: original.features,
      amenities: original.amenities,
      legal_checklist: original.legal_checklist,
      nearby_places: original.nearby_places,
      status: "draft",
    });

    setBusyId(null);
    if (insertError) {
      toast.error("Could not duplicate the listing.");
      return;
    }
    toast.success("Listing duplicated as a new draft.", {
      description: "Edit it and add photos before submitting for review.",
    });
    router.refresh();
  };

  const openPaymentInstructions = (listing: OwnerListing) => {
    if (!listing.featuredRequestId) return;
    setModalTarget({
      property: listing.property,
      requestId: listing.featuredRequestId,
      reference: listing.featuredReference ?? "NRH-FEATURED",
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gold-700">Owner Dashboard</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-navy-900 md:text-3xl">
            My Listings
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Manage your submitted properties, track views, and see buyer
            inquiry counts.
          </p>
        </div>
        <Button href="/owner/properties/new" variant="gold">
          <PlusCircle aria-hidden />
          Add New Property
        </Button>
      </div>

      {listings.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No listings yet"
          description="Submit your first property and our team will review and publish it — usually within 2 working days."
          action={
            <Button href="/owner/properties/new" variant="gold">
              <PlusCircle aria-hidden />
              Add New Property
            </Button>
          }
        />
      ) : (
        <DataTable
          headers={[
            "Property",
            "Status",
            "Featured",
            "Views",
            "Inquiries",
            "Last Updated",
            "Actions",
          ]}
        >
          {listings.map(({ property: p, ...listing }) => (
            <DataTableRow key={p.id}>
              <DataTableCell>
                <p className="max-w-64 truncate text-sm font-semibold text-navy-900">
                  {p.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {p.priceLabel} · {p.city}, {p.district}
                </p>
                {p.status === "Rejected" && (
                  <p className="mt-1 flex items-start gap-1 text-xs text-rose-600">
                    <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                    <span>
                      <span className="font-semibold">Rejected:</span>{" "}
                      {p.rejectionReason ||
                        "No reason provided — contact Nilam Realty Holdings for details."}
                    </span>
                  </p>
                )}
              </DataTableCell>
              <DataTableCell>
                <StatusBadge status={p.status} />
              </DataTableCell>
              <DataTableCell>
                <div className="flex flex-col items-start gap-1.5">
                  <FeaturedStatusBadge status={p.featuredStatus} />
                  {p.featuredStatus === "Not Featured" &&
                    p.status === "Published" && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 px-3 text-xs [&_svg]:size-3.5"
                        disabled={busyId === p.id}
                        onClick={() => activateFeatured(p)}
                      >
                        {busyId === p.id ? (
                          <Loader2 className="animate-spin" aria-hidden />
                        ) : (
                          <Star aria-hidden />
                        )}
                        Activate Featured
                      </Button>
                    )}
                  {(p.featuredStatus === "Featured Requested" ||
                    p.featuredStatus === "Payment Pending") &&
                    listing.featuredRequestId && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 px-3 text-xs [&_svg]:size-3.5"
                        onClick={() =>
                          openPaymentInstructions({ property: p, ...listing })
                        }
                      >
                        <CreditCard aria-hidden />
                        Pay & Upload Screenshot
                      </Button>
                    )}
                  {(p.featuredStatus === "Payment Sent" ||
                    p.featuredStatus === "Under Review") && (
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <Clock className="size-3.5 shrink-0" aria-hidden />
                      Payment verification in progress
                    </p>
                  )}
                  {p.featuredStatus === "Featured Active" &&
                    p.featuredExpiresAt && (
                      <p className="flex items-center gap-1 text-xs text-slate-500">
                        <CalendarClock className="size-3.5 shrink-0" aria-hidden />
                        Active until {formatDate(p.featuredExpiresAt)}
                      </p>
                    )}
                  {p.featuredStatus === "Featured Expired" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 px-3 text-xs [&_svg]:size-3.5"
                      disabled={busyId === p.id}
                      onClick={() => activateFeatured(p)}
                    >
                      <RotateCcw aria-hidden />
                      Renew Featured
                    </Button>
                  )}
                  {p.featuredStatus === "Featured Rejected" && (
                    <>
                      <p className="flex items-center gap-1 text-xs text-rose-600">
                        <CircleAlert className="size-3.5 shrink-0" aria-hidden />
                        Payment could not be verified
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 px-3 text-xs [&_svg]:size-3.5"
                        disabled={busyId === p.id}
                        onClick={() => activateFeatured(p)}
                      >
                        <RotateCcw aria-hidden />
                        Try Again
                      </Button>
                    </>
                  )}
                </div>
              </DataTableCell>
              <DataTableCell>
                <span className="inline-flex items-center gap-1.5 text-sm text-slate-600 tabular-nums">
                  <Eye className="size-3.5 text-slate-400" aria-hidden />
                  {p.views.toLocaleString()}
                </span>
              </DataTableCell>
              <DataTableCell>
                <span className="inline-flex items-center gap-1.5 text-sm text-slate-600 tabular-nums">
                  <MailQuestion className="size-3.5 text-slate-400" aria-hidden />
                  {p.inquiryCount}
                </span>
              </DataTableCell>
              <DataTableCell>
                <span className="text-sm text-slate-500">{formatDate(p.createdAt)}</span>
              </DataTableCell>
              <DataTableCell>
                <div className="flex items-center gap-1.5">
                  {p.status === "Published" && (
                    <Button
                      href={`/properties/${p.slug}`}
                      variant="ghost"
                      size="sm"
                      aria-label={`View ${p.title}`}
                    >
                      <Eye aria-hidden />
                      View
                    </Button>
                  )}
                  {p.status !== "Sold" &&
                    p.status !== "Rented" &&
                    p.status !== "Archived" && (
                      <Button
                        href={`/owner/properties/${p.id}/edit`}
                        variant="ghost"
                        size="sm"
                        aria-label={`Edit ${p.title}`}
                      >
                        <Pencil aria-hidden />
                        Edit
                      </Button>
                    )}
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Duplicate ${p.title}`}
                    disabled={busyId === p.id}
                    onClick={() => duplicateListing(p)}
                  >
                    {busyId === p.id ? (
                      <Loader2 className="animate-spin" aria-hidden />
                    ) : (
                      <Copy aria-hidden />
                    )}
                    Duplicate
                  </Button>
                  {(p.status === "Draft" || p.status === "Rejected") && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busyId === p.id}
                      onClick={() => submitForReview(p)}
                    >
                      {busyId === p.id ? (
                        <Loader2 className="animate-spin" aria-hidden />
                      ) : (
                        <SendHorizonal aria-hidden />
                      )}
                      Submit for Review
                    </Button>
                  )}
                </div>
              </DataTableCell>
            </DataTableRow>
          ))}
        </DataTable>
      )}

      <p className="text-xs text-slate-400">
        Tip: Published listings show live view and inquiry counts. Our team
        contacts you directly whenever a serious buyer inquires.
      </p>

      <FeaturedUpgradeModal
        open={modalTarget !== null}
        onClose={() => setModalTarget(null)}
        propertyTitle={modalTarget?.property.title}
        reference={modalTarget?.reference}
        requestId={modalTarget?.requestId}
        propertyId={modalTarget?.property.id}
      />
    </div>
  );
}
