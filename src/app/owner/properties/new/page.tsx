import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { PropertyForm } from "@/components/forms/PropertyForm";

export const metadata: Metadata = {
  title: "Add Property",
};

export default function AddPropertyPage() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-gold-700">Owner Dashboard</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-navy-900 md:text-3xl">
          Add New Property
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
          Fill in the details below. Our team reviews every submission before
          it goes live — we&apos;ll call you if anything needs clarification.
        </p>
        <p className="mt-4 inline-flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <ShieldCheck className="mt-0.5 size-4.5 shrink-0" aria-hidden />
          Your personal contact details stay private. Buyers only ever see
          Nilam Realty Holdings contact information.
        </p>
      </div>

      <PropertyForm />
    </div>
  );
}
