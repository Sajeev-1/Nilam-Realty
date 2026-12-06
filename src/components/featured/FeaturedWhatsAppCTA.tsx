"use client";

import { Copy, MessageCircle } from "lucide-react";
import {
  FEATURED_LISTING_WHATSAPP,
  FEATURED_LISTING_WHATSAPP_LINK,
} from "@/lib/constants";
import { copyToClipboard } from "@/lib/clipboard";
import { Button } from "@/components/ui/Button";

type FeaturedWhatsAppCTAProps = {
  /** Prefilled WhatsApp message (UI demo — opens wa.me, no real integration). */
  message: string;
};

export function FeaturedWhatsAppCTA({ message }: FeaturedWhatsAppCTAProps) {
  const href = `${FEATURED_LISTING_WHATSAPP_LINK}?text=${encodeURIComponent(message)}`;

  return (
    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
      <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-emerald-800 uppercase">
        <MessageCircle className="size-4" aria-hidden />
        Send payment screenshot on WhatsApp
      </p>
      <p className="mt-2 text-lg font-bold text-navy-900">
        {FEATURED_LISTING_WHATSAPP}
      </p>
      <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
        <Button href={href} external variant="whatsapp" className="flex-1">
          <MessageCircle aria-hidden />
          Open WhatsApp
        </Button>
        <Button
          variant="outline"
          className="flex-1"
          onClick={() => copyToClipboard(FEATURED_LISTING_WHATSAPP)}
        >
          <Copy aria-hidden />
          Copy Number
        </Button>
      </div>
    </div>
  );
}
