import { FEATURED_LISTING_STEPS } from "@/lib/constants";

/** Numbered "how to activate" steps for the Featured Listing upgrade. */
export function FeaturedActivationSteps() {
  return (
    <div>
      <p className="text-sm font-bold text-navy-900">
        How to activate your Featured Listing:
      </p>
      <ol className="mt-3 space-y-2.5">
        {FEATURED_LISTING_STEPS.map((step, i) => (
          <li key={step} className="flex items-start gap-3 text-sm text-slate-600">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-gold-100 text-xs font-bold text-gold-800">
              {i + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}
