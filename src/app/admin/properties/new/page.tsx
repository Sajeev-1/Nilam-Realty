import type { Metadata } from "next";
import { Building2 } from "lucide-react";
import { PropertyForm } from "@/components/forms/PropertyForm";

export const metadata: Metadata = {
  title: "Add Internal Listing",
};

export default function AddInternalListingPage() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-gold-700">Admin Console</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-navy-900 md:text-3xl">
          Add Internal Listing
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
          Create a company-managed listing on behalf of Nilam Realty Holdings.
          Internal listings skip owner review and are published directly.
        </p>
        <p className="mt-4 inline-flex items-start gap-2.5 rounded-xl border border-navy-200 bg-navy-50 px-4 py-3 text-sm text-navy-800">
          <Building2 className="mt-0.5 size-4.5 shrink-0" aria-hidden />
          Buyers will see Nilam Realty Holdings as the point of contact for
          this listing.
        </p>
      </div>

      <PropertyForm variant="admin" />
    </div>
  );
}
