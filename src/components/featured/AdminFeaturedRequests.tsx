"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  CheckCircle2,
  Eye,
  ImageIcon,
  Loader2,
  Star,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { FeaturedStatus } from "@/types/property";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import {
  DataTable,
  DataTableCell,
  DataTableRow,
} from "@/components/dashboard/DataTable";
import { FeaturedStatusBadge } from "@/components/featured/FeaturedStatusBadge";

const REJECT_REASONS = [
  "Payment not received",
  "Screenshot unclear",
  "Wrong amount",
  "Other reason",
] as const;

export type AdminFeaturedRequestItem = {
  id: string;
  status: FeaturedStatus;
  paymentMethod: string | null;
  paymentReference: string | null;
  screenshotUrl: string | null;
  requestedAt: string;
  propertyId: string;
  propertyTitle: string;
  propertySlug: string;
  propertyPublished: boolean;
  propertyPriceLabel: string;
  propertyCity: string;
  ownerName: string;
};

/** Admin table of Featured Listing requests — verification runs through
 *  admin-only Postgres RPCs (activate_featured_listing / reject_featured_listing). */
export function AdminFeaturedRequests({
  requests,
}: {
  requests: AdminFeaturedRequestItem[];
}) {
  const router = useRouter();
  const [activating, setActivating] = useState<AdminFeaturedRequestItem | null>(null);
  const [rejecting, setRejecting] = useState<AdminFeaturedRequestItem | null>(null);
  const [viewingScreenshot, setViewingScreenshot] =
    useState<AdminFeaturedRequestItem | null>(null);
  const [rejectReason, setRejectReason] = useState<string>(REJECT_REASONS[0]);
  const [rejectNote, setRejectNote] = useState("");
  const [busy, setBusy] = useState(false);

  const markReceived = async (req: AdminFeaturedRequestItem) => {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("featured_listing_requests")
      .update({ status: "under_review" })
      .eq("id", req.id);
    if (!error) {
      await supabase
        .from("properties")
        .update({ featured_status: "under_review" })
        .eq("id", req.propertyId);
    }
    setBusy(false);
    if (error) {
      toast.error("Could not update the request.");
      return;
    }
    toast.success(`Payment for "${req.propertyTitle}" marked as received.`);
    router.refresh();
  };

  const activate = async () => {
    if (!activating) return;
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.rpc("activate_featured_listing", {
      request_id: activating.id,
    });
    setBusy(false);
    setActivating(null);
    if (error) {
      toast.error("Could not activate the Featured Listing.", {
        description: error.message,
      });
      return;
    }
    toast.success("Featured Listing activated for 30 days.");
    router.refresh();
  };

  const reject = async () => {
    if (!rejecting) return;
    setBusy(true);
    const supabase = createClient();
    const reason = rejectNote ? `${rejectReason} — ${rejectNote}` : rejectReason;
    const { error } = await supabase.rpc("reject_featured_listing", {
      request_id: rejecting.id,
      reason,
    });
    setBusy(false);
    setRejecting(null);
    if (error) {
      toast.error("Could not reject the request.", { description: error.message });
      return;
    }
    toast.success("Featured Listing request rejected.", { description: reason });
    router.refresh();
  };

  return (
    <section aria-label="Featured listing requests">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-bold text-navy-900">
          <Star className="size-4.5 text-gold-600" aria-hidden />
          Featured Listing Requests
        </h2>
        <p className="text-xs text-slate-400">
          Manual payment verification by the Nilam Realty team
        </p>
      </div>
      {requests.length === 0 ? (
        <p className="rounded-2xl border border-slate-200/80 bg-white px-5 py-6 text-sm text-slate-500 shadow-card">
          No Featured Listing requests right now.
        </p>
      ) : (
        <DataTable
          headers={[
            "Property",
            "Owner",
            "Featured Status",
            "Payment Method",
            "Payment Reference",
            "Requested Date",
            "Actions",
          ]}
        >
          {requests.map((req) => (
            <DataTableRow key={req.id}>
              <DataTableCell>
                <p className="max-w-56 truncate text-sm font-semibold text-navy-900">
                  {req.propertyTitle}
                </p>
                <p className="text-xs text-slate-500">
                  {req.propertyPriceLabel} · {req.propertyCity}
                </p>
              </DataTableCell>
              <DataTableCell>
                <span className="text-sm text-slate-700">{req.ownerName}</span>
              </DataTableCell>
              <DataTableCell>
                <FeaturedStatusBadge status={req.status} />
              </DataTableCell>
              <DataTableCell>
                <span className="text-sm text-slate-600">
                  {req.paymentMethod ?? "—"}
                </span>
              </DataTableCell>
              <DataTableCell>
                <span className="font-mono text-xs font-semibold text-navy-800">
                  {req.paymentReference ?? "—"}
                </span>
              </DataTableCell>
              <DataTableCell>
                <span className="text-sm text-slate-500">
                  {formatDate(req.requestedAt)}
                </span>
              </DataTableCell>
              <DataTableCell>
                <div className="flex items-center gap-1">
                  {req.propertyPublished && (
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`View ${req.propertyTitle}`}
                      href={`/properties/${req.propertySlug}`}
                    >
                      <Eye aria-hidden />
                    </Button>
                  )}
                  {req.screenshotUrl && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setViewingScreenshot(req)}
                    >
                      <ImageIcon aria-hidden />
                      Screenshot
                    </Button>
                  )}
                  {(req.status === "Payment Pending" ||
                    req.status === "Payment Sent") && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => markReceived(req)}
                    >
                      <BadgeCheck aria-hidden />
                      Mark Payment Received
                    </Button>
                  )}
                  {req.status !== "Featured Active" &&
                    req.status !== "Featured Rejected" && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          onClick={() => setActivating(req)}
                        >
                          <CheckCircle2 aria-hidden />
                          Activate
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busy}
                          className="text-rose-600 hover:bg-rose-50"
                          onClick={() => {
                            setRejectReason(REJECT_REASONS[0]);
                            setRejectNote("");
                            setRejecting(req);
                          }}
                        >
                          <XCircle aria-hidden />
                          Reject
                        </Button>
                      </>
                    )}
                </div>
              </DataTableCell>
            </DataTableRow>
          ))}
        </DataTable>
      )}

      {/* Screenshot viewer */}
      <Modal
        open={viewingScreenshot !== null}
        onClose={() => setViewingScreenshot(null)}
        title="Payment Screenshot"
      >
        {viewingScreenshot?.screenshotUrl && (
          <div className="space-y-3">
            <p className="text-sm font-semibold text-navy-900">
              {viewingScreenshot.propertyTitle}
            </p>
            {/* eslint-disable-next-line @next/next/no-img-element -- admin review of an R2-hosted upload */}
            <img
              src={viewingScreenshot.screenshotUrl}
              alt={`Payment screenshot for ${viewingScreenshot.propertyTitle}`}
              className="max-h-[60vh] w-full rounded-xl border border-slate-200 object-contain"
            />
            <Button
              href={viewingScreenshot.screenshotUrl}
              external
              variant="outline"
              size="sm"
              className="w-full"
            >
              Open Full Size
            </Button>
          </div>
        )}
      </Modal>

      {/* Activate confirmation */}
      <Modal
        open={activating !== null}
        onClose={() => setActivating(null)}
        title="Activate Featured Listing?"
      >
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-slate-600">
            The listing will be featured for 30 days — top of search results
            and the homepage Featured Properties section.
          </p>
          {activating && (
            <p className="rounded-xl bg-sand-100 px-4 py-3 text-sm font-semibold text-navy-900">
              {activating.propertyTitle}
            </p>
          )}
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Button variant="outline" onClick={() => setActivating(null)}>
              Cancel
            </Button>
            <Button variant="gold" disabled={busy} onClick={activate}>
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

      {/* Reject with reason */}
      <Modal
        open={rejecting !== null}
        onClose={() => setRejecting(null)}
        title="Reject Featured Request"
      >
        <div className="space-y-4">
          {rejecting && (
            <p className="rounded-xl bg-sand-100 px-4 py-3 text-sm font-semibold text-navy-900">
              {rejecting.propertyTitle}
            </p>
          )}
          <Select
            label="Reason"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
          >
            {REJECT_REASONS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </Select>
          <Textarea
            label="Notes to owner"
            placeholder="Optional details shown to the owner…"
            value={rejectNote}
            onChange={(e) => setRejectNote(e.target.value)}
            rows={3}
          />
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Button variant="outline" onClick={() => setRejecting(null)}>
              Cancel
            </Button>
            <Button variant="danger" disabled={busy} onClick={reject}>
              {busy ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : (
                <XCircle aria-hidden />
              )}
              Reject Request
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
