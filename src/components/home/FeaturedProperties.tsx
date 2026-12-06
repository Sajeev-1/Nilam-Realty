import { ArrowRight, Building2 } from "lucide-react";
import type { Property } from "@/types/property";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { EmptyState } from "@/components/ui/EmptyState";

export function FeaturedProperties({ properties }: { properties: Property[] }) {
  return (
    <section aria-label="Featured properties" className="py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Handpicked For You"
          title="Featured Properties"
          description="Premium listings boosted for higher visibility and managed by Nilam Realty Holdings."
        />
        {properties.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="New listings are on the way"
            description="Our team is reviewing fresh properties right now. Check back soon or tell us what you're looking for."
            action={
              <Button href="/contact" variant="gold">
                Talk to Nilam Realty
              </Button>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        )}
        <p className="mt-6 text-center text-xs text-slate-400">
          Featured placement is available for verified listings after payment
          confirmation.
        </p>
        <div className="mt-8 text-center">
          <Button href="/properties" variant="outline" size="lg">
            View All Properties
            <ArrowRight aria-hidden />
          </Button>
        </div>
      </div>
    </section>
  );
}
