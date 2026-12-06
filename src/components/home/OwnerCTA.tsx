import { MessagesSquare, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function OwnerCTA() {
  return (
    <section aria-label="List your property" className="px-4 py-16 sm:px-6 md:py-20 lg:px-8">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-navy-950 px-6 py-14 text-center shadow-2xl sm:px-12 md:py-20">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -top-24 -right-24 size-96 rounded-full bg-gold-500/15 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 size-96 rounded-full bg-navy-500/30 blur-3xl" />
        </div>
        <div className="relative">
          <p className="text-xs font-bold tracking-[0.2em] text-gold-300 uppercase">
            For Property Owners
          </p>
          <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-bold tracking-tight text-balance text-white md:text-4xl">
            Own land or property? List it with Nilam Realty Holdings.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-navy-100">
            Professional presentation, protected privacy, and a team that
            handles every buyer inquiry for you — free to submit.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              href="/login?redirect=/owner/properties/new"
              variant="gold"
              size="lg"
            >
              <Upload aria-hidden />
              Submit Your Property
            </Button>
            <Button href="/contact" variant="outline-light" size="lg">
              <MessagesSquare aria-hidden />
              Talk to Our Team
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
