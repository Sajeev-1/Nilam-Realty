import Link from "next/link";
import {
  ArrowUpRight,
  Building,
  Building2,
  Home,
  Palmtree,
  Store,
  Trees,
} from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";

const categories = [
  {
    icon: Trees,
    title: "Land",
    description: "Residential and bare land plots ready to build on.",
    count: "94 listings",
  },
  {
    icon: Home,
    title: "Houses",
    description: "Family homes in established neighbourhoods islandwide.",
    count: "67 listings",
  },
  {
    icon: Building,
    title: "Apartments",
    description: "Modern apartments in Colombo and the suburbs.",
    count: "35 listings",
  },
  {
    icon: Palmtree,
    title: "Villas",
    description: "Luxury and holiday villas along the coast and hills.",
    count: "22 listings",
  },
  {
    icon: Store,
    title: "Commercial",
    description: "Buildings, showrooms, and office space for business.",
    count: "18 listings",
  },
  {
    icon: Building2,
    title: "Estates",
    description: "Tea, coconut, and agricultural estates with income.",
    count: "12 listings",
  },
];

export function PropertyCategories() {
  return (
    <section aria-label="Property categories" className="bg-sand-50/70 py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Browse by Category"
          title="What Are You Looking For?"
          description="Explore every kind of property Sri Lanka has to offer, all verified by our team."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c.title}
              href="/properties"
              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold-300 hover:shadow-card-hover"
            >
              <div className="flex items-start justify-between">
                <span className="flex size-12 items-center justify-center rounded-xl bg-navy-50 text-navy-700 transition-colors group-hover:bg-gold-100 group-hover:text-gold-700">
                  <c.icon className="size-6" aria-hidden />
                </span>
                <ArrowUpRight
                  className="size-5 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-gold-600"
                  aria-hidden
                />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-navy-900">{c.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                {c.description}
              </p>
              <p className="mt-3 text-xs font-bold tracking-wide text-gold-700 uppercase">
                {c.count}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
