"use client";

import { Star } from "lucide-react";
import {
  FEATURED_LISTING_FEE_LABEL,
  featuredWhatsAppMessage,
} from "@/lib/constants";
import { Modal } from "@/components/ui/Modal";
import { FeaturedActivationSteps } from "@/components/featured/FeaturedActivationSteps";
import { FeaturedPaymentDetails } from "@/components/featured/FeaturedPaymentDetails";
import { FeaturedWhatsAppCTA } from "@/components/featured/FeaturedWhatsAppCTA";
import { PaymentScreenshotUpload } from "@/components/featured/PaymentScreenshotUpload";

type FeaturedUpgradeModalProps = {
  open: boolean;
  onClose: () => void;
  /** Listing the upgrade applies to; omitted for the generic promo modal. */
  propertyTitle?: string;
  /** Existing payment reference if the listing already requested featuring. */
  reference?: string;
  /** When set, shows the real payment-screenshot upload for this request. */
  requestId?: string;
  propertyId?: string;
};

/** Payment-instructions modal for the Featured Listing upgrade. */
export function FeaturedUpgradeModal({
  open,
  onClose,
  propertyTitle,
  reference = "NRH-FEATURED-1042",
  requestId,
  propertyId,
}: FeaturedUpgradeModalProps) {
  return (
    <Modal open={open} onClose={onClose} title="Featured Listing" className="sm:max-w-xl">
      <div className="space-y-5">
        <div className="rounded-2xl bg-gradient-to-r from-gold-50 to-sand-50 px-4 py-3.5">
          <p className="flex items-center gap-2 text-sm font-bold text-navy-900">
            <Star className="size-4.5 text-gold-600" aria-hidden />
            Boost visibility — appear at the top of search results and on the
            homepage.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            One-time fee: <span className="font-bold text-navy-900">{FEATURED_LISTING_FEE_LABEL}</span>
            {propertyTitle && (
              <>
                {" "}· For: <span className="font-semibold text-navy-800">{propertyTitle}</span>
              </>
            )}
          </p>
        </div>

        <FeaturedActivationSteps />
        <FeaturedPaymentDetails reference={reference} />
        {requestId && propertyId && (
          <PaymentScreenshotUpload
            requestId={requestId}
            propertyId={propertyId}
            onUploaded={onClose}
          />
        )}
        <FeaturedWhatsAppCTA message={featuredWhatsAppMessage(reference)} />

        <p className="text-center text-xs text-slate-400">
          Featured Listings go live after Nilam Realty Holdings verifies your
          payment — usually within 24 hours.
        </p>
      </div>
    </Modal>
  );
}
