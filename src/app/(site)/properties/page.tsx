import type { Metadata } from "next";
import { BadgeCheck } from "lucide-react";
import { fetchPublishedProperties } from "@/lib/db/public";
import { PropertiesExplorer } from "@/components/properties/PropertiesExplorer";
import type { PropertyFilterState } from "@/components/properties/PropertyFilters";

export const metadata: Metadata = {
  title: "Properties in Sri Lanka",
  description:
    "Explore verified lands, houses, apartments, villas, commercial properties, and estates across Sri Lanka with Nilam Realty Holdings.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const [params, properties] = await Promise.all([
    searchParams,
    fetchPublishedProperties(),
  ]);
  const first = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v;

  const initialFilters: Partial<PropertyFilterState> = {
    keyword: first(params.keyword) ?? "",
    district: first(params.district) ?? "",
    type: first(params.type) ?? "",
    budgetIndex: Number(first(params.budget) ?? 0) || 0,
  };

  return (
    <>
      <section className="relative overflow-hidden bg-navy-950 py-14 md:py-20">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -top-24 right-0 size-96 rounded-full bg-gold-500/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 size-96 rounded-full bg-navy-500/30 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold text-gold-300">
            <BadgeCheck className="size-3.5" aria-hidden />
            Every listing reviewed by our team
          </p>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-white md:text-5xl">
            Explore Properties in Sri Lanka
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-navy-100">
            Verified lands, homes, and estates across the island. Owner details
            stay protected — every inquiry is handled by Nilam Realty Holdings.
          </p>
        </div>
      </section>

      <div className="bg-sand-50/50 pt-8">
        <PropertiesExplorer properties={properties} initialFilters={initialFilters} />
      </div>
    </>
  );
}
