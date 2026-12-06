"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Crown, ShieldCheck, Zap } from "lucide-react";
import {
  FEATURED_LISTING_BENEFITS,
  FEATURED_LISTING_FEE_LABEL,
  featuredWhatsAppMessage,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { FeaturedActivationSteps } from "@/components/featured/FeaturedActivationSteps";
import { FeaturedPaymentDetails } from "@/components/featured/FeaturedPaymentDetails";
import { FeaturedWhatsAppCTA } from "@/components/featured/FeaturedWhatsAppCTA";
import { PaymentScreenshotMockUpload } from "@/components/featured/PaymentScreenshotMockUpload";

type FeaturedListingCardProps = {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  /** UI-only payment reference, e.g. NRH-FEATURED-1042 */
  reference: string;
};

/** Featured Listing opt-in card shown inside the add-property form. */
export function FeaturedListingCard({
  enabled,
  onChange,
  reference,
}: FeaturedListingCardProps) {
  const message = featuredWhatsAppMessage(reference);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border-2 bg-white shadow-card transition-colors",
        enabled ? "border-gold-400" : "border-gold-200"
      )}
    >
      <div className="bg-gradient-to-r from-gold-50 via-white to-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gold-500 text-navy-950 shadow-sm">
              <Crown className="size-5" aria-hidden />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-semibold text-navy-900">
                  Featured Listing
                </h3>
                <Badge variant="solid-gold">
                  <Zap aria-hidden />
                  Recommended
                </Badge>
              </div>
              <p className="mt-1 text-sm text-slate-500">
                Boost visibility — appear at the top of search results and on
                the homepage.
              </p>
            </div>
          </div>
          <p className="text-right">
            <span className="block font-display text-2xl font-bold text-navy-900">
              {FEATURED_LISTING_FEE_LABEL}
            </span>
            <span className="text-xs text-slate-400">one-time fee</span>
          </p>
        </div>

        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {FEATURED_LISTING_BENEFITS.map((benefit) => (
            <li
              key={benefit}
              className="flex items-start gap-2.5 text-sm text-slate-600"
            >
              <CheckCircle2
                className="mt-0.5 size-4 shrink-0 text-gold-600"
                aria-hidden
              />
              {benefit}
            </li>
          ))}
        </ul>

        <label
          className={cn(
            "mt-5 flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3.5 text-sm font-semibold transition-colors select-none",
            enabled
              ? "border-gold-400 bg-gold-50 text-navy-900"
              : "border-slate-200 bg-white text-slate-700 hover:border-gold-300"
          )}
        >
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => onChange(e.target.checked)}
            className="size-4.5 accent-gold-600"
          />
          Enable Featured Listing for this property
        </label>
      </div>

      <AnimatePresence initial={false}>
        {enabled && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <div className="space-y-5 border-t border-gold-200 bg-sand-50/50 p-6 sm:p-8">
              <FeaturedActivationSteps />
              <div className="grid gap-5 lg:grid-cols-2">
                <FeaturedPaymentDetails reference={reference} />
                <FeaturedWhatsAppCTA message={message} />
              </div>
              <PaymentScreenshotMockUpload whatsappMessage={message} />
              <p className="flex items-start gap-2 rounded-xl border border-navy-100 bg-white px-3.5 py-2.5 text-xs text-slate-500">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-navy-600" aria-hidden />
                Featured activation will be reviewed manually by Nilam Realty
                Holdings.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
