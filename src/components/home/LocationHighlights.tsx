import Link from "next/link";
import { MapPin } from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";

const locations = [
  { name: "Colombo", note: "Commercial capital & suburbs", listings: 96 },
  { name: "Gampaha", note: "Airport belt & growing towns", listings: 44 },
  { name: "Kandy", note: "Hill capital heritage homes", listings: 31 },
  { name: "Galle", note: "Southern coast & fort living", listings: 28 },
  { name: "Kurunegala", note: "Coconut triangle estates", listings: 19 },
  { name: "Nuwara Eliya", note: "Tea country & cool climate", listings: 14 },
  { name: "Matara", note: "Southern beaches & town life", listings: 10 },
  { name: "Jaffna", note: "The rising northern market", listings: 6 },
];

const gradients = [
  "from-navy-800 to-navy-600",
  "from-navy-700 to-navy-500",
  "from-gold-700 to-gold-500",
  "from-navy-900 to-navy-700",
  "from-gold-600 to-gold-400",
  "from-navy-600 to-navy-400",
  "from-navy-800 to-gold-700",
  "from-navy-950 to-navy-800",
];

export function LocationHighlights() {
  return (
    <section aria-label="Locations across Sri Lanka" className="bg-sand-50/70 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Across the Island"
          title="Explore Properties by District"
          description="From the Colombo metro to the tea country and the northern peninsula — we cover Sri Lanka."
        />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {locations.map((loc, i) => (
            <Link
              key={loc.name}
              href="/properties"
              className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradients[i]} p-5 text-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover`}
            >
              <div
                className="absolute -right-6 -bottom-6 size-24 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-150"
                aria-hidden
              />
              <MapPin className="size-5 text-white/70" aria-hidden />
              <h3 className="mt-3 text-lg font-bold">{loc.name}</h3>
              <p className="mt-0.5 text-xs text-white/70">{loc.note}</p>
              <p className="mt-3 text-xs font-semibold tracking-wide text-white/90 uppercase">
                {loc.listings} listings
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
