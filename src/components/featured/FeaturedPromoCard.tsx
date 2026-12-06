"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Crown, Zap } from "lucide-react";
import { FEATURED_LISTING_FEE_LABEL } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { FeaturedUpgradeModal } from "@/components/featured/FeaturedUpgradeModal";

/** Owner-dashboard promotion card for the Featured Listing upgrade. */
export function FeaturedPromoCard() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <motion.section
        aria-label="Featured Listing promotion"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative overflow-hidden rounded-2xl border border-gold-300 bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 p-6 shadow-card sm:p-7"
      >
        <div
          className="pointer-events-none absolute -top-16 -right-10 size-56 rounded-full bg-gold-500/20 blur-3xl"
          aria-hidden
        />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gold-500 text-navy-950 shadow-sm">
              <Crown className="size-6" aria-hidden />
            </span>
            <div className="max-w-xl">
              <h2 className="text-lg font-bold text-white">
                Get More Views with Featured Listing
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-navy-100">
                Boost your property to the top of search results and homepage
                featured sections for only {FEATURED_LISTING_FEE_LABEL}.
              </p>
            </div>
          </div>
          <Button variant="gold" onClick={() => setOpen(true)}>
            <Zap aria-hidden />
            Activate Featured Listing
          </Button>
        </div>
      </motion.section>

      <FeaturedUpgradeModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
