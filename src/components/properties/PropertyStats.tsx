import {
  Bath,
  BedDouble,
  Building2,
  CalendarCheck2,
  Car,
  Ruler,
  Route,
  Tag,
} from "lucide-react";
import type { Property } from "@/types/property";
import { formatLandSize } from "@/lib/format";

export function PropertyStats({ property }: { property: Property }) {
  const stats = [
    { icon: Building2, label: "Property Type", value: property.type },
    { icon: Tag, label: "Purpose", value: `For ${property.purpose}` },
    {
      icon: Ruler,
      label: "Land Size",
      value: formatLandSize(property.landSize, property.landUnit),
    },
    {
      icon: BedDouble,
      label: "Bedrooms",
      value: property.bedrooms != null ? String(property.bedrooms) : "—",
    },
    {
      icon: Bath,
      label: "Bathrooms",
      value: property.bathrooms != null ? String(property.bathrooms) : "—",
    },
    {
      icon: Car,
      label: "Parking",
      value:
        property.parking != null && property.parking > 0
          ? `${property.parking} vehicles`
          : "—",
    },
    { icon: Route, label: "Road Access", value: property.roadAccess },
    { icon: CalendarCheck2, label: "Availability", value: "Available now" },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card"
        >
          <s.icon className="size-5 text-gold-600" aria-hidden />
          <dt className="mt-2.5 text-xs font-medium text-slate-500">{s.label}</dt>
          <dd className="mt-0.5 text-sm font-semibold text-navy-900">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}
