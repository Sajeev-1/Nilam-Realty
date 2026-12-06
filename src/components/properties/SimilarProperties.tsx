import type { Property } from "@/types/property";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PropertyCard } from "@/components/properties/PropertyCard";

export function SimilarProperties({ similar }: { similar: Property[] }) {
  if (similar.length === 0) return null;

  return (
    <section aria-label="Similar properties" className="border-t border-slate-100 bg-sand-50/60 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Keep Exploring"
          title="Similar Properties"
          description="More verified listings you may like, handled end-to-end by Nilam Realty Holdings."
          align="left"
          className="mb-8 md:mb-10"
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {similar.map((p) => (
            <PropertyCard key={p.id} property={p} variant="compact" />
          ))}
        </div>
      </div>
    </section>
  );
}
