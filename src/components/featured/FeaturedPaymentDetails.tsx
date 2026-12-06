"use client";

import { Building2, Copy, CreditCard } from "lucide-react";
import {
  FEATURED_LISTING_FEE_LABEL,
  FEATURED_LISTING_PAYMENT_DETAILS,
} from "@/lib/constants";
import { copyToClipboard } from "@/lib/clipboard";
import { Button } from "@/components/ui/Button";

type FeaturedPaymentDetailsProps = {
  /** UI-only payment reference, e.g. NRH-FEATURED-1042 */
  reference: string;
};

/** Mock bank deposit details for the Featured Listing fee — UI demo only. */
export function FeaturedPaymentDetails({ reference }: FeaturedPaymentDetailsProps) {
  const d = FEATURED_LISTING_PAYMENT_DETAILS;
  const rows = [
    { label: "Account Name", value: d.accountName },
    { label: "Bank", value: d.bankName },
    { label: "Branch", value: d.branch },
    { label: "Account Number", value: d.accountNumber },
    { label: "Payment Reference", value: reference },
  ];

  const copyAll = () =>
    copyToClipboard(
      [
        `Featured Listing fee: ${FEATURED_LISTING_FEE_LABEL}`,
        ...rows.map((r) => `${r.label}: ${r.value}`),
      ].join("\n"),
      "Bank details copied to clipboard."
    );

  return (
    <div className="rounded-2xl border border-navy-100 bg-navy-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-navy-800 uppercase">
          <Building2 className="size-4" aria-hidden />
          Bank payment details
        </p>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-100 px-2.5 py-1 text-xs font-bold text-gold-800">
          <CreditCard className="size-3.5" aria-hidden />
          Fee: {FEATURED_LISTING_FEE_LABEL}
        </span>
      </div>
      <dl className="mt-3 space-y-1.5">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between gap-3 text-sm"
          >
            <dt className="text-slate-500">{row.label}</dt>
            <dd className="font-semibold text-navy-900 tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
      <Button variant="outline" size="sm" onClick={copyAll} className="mt-3.5 w-full">
        <Copy aria-hidden />
        Copy Bank Details
      </Button>
    </div>
  );
}
