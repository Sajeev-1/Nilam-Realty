"use client";

import { RotateCcw, ShieldCheck } from "lucide-react";
import {
  AMENITY_OPTIONS,
  BUDGET_RANGES,
  DISTRICTS,
  PROPERTY_PURPOSES,
  PROPERTY_TYPES,
} from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

export type PropertyFilterState = {
  keyword: string;
  district: string;
  type: string;
  purpose: string;
  budgetIndex: number;
  minLandSize: string;
  bedrooms: string;
  bathrooms: string;
  amenities: string[];
  verifiedOnly: boolean;
};

export const defaultFilters: PropertyFilterState = {
  keyword: "",
  district: "",
  type: "",
  purpose: "",
  budgetIndex: 0,
  minLandSize: "",
  bedrooms: "",
  bathrooms: "",
  amenities: [],
  verifiedOnly: false,
};

type PropertyFiltersProps = {
  filters: PropertyFilterState;
  onChange: (next: PropertyFilterState) => void;
  className?: string;
};

export function PropertyFilters({
  filters,
  onChange,
  className,
}: PropertyFiltersProps) {
  const set = <K extends keyof PropertyFilterState>(
    key: K,
    value: PropertyFilterState[K]
  ) => onChange({ ...filters, [key]: value });

  return (
    <div className={cn("space-y-5", className)}>
      <Input
        label="Keyword"
        placeholder="Search title, city…"
        value={filters.keyword}
        onChange={(e) => set("keyword", e.target.value)}
      />
      <Select
        label="District"
        value={filters.district}
        onChange={(e) => set("district", e.target.value)}
      >
        <option value="">All districts</option>
        {DISTRICTS.map((d) => (
          <option key={d}>{d}</option>
        ))}
      </Select>
      <Select
        label="Property Type"
        value={filters.type}
        onChange={(e) => set("type", e.target.value)}
      >
        <option value="">All types</option>
        {PROPERTY_TYPES.map((t) => (
          <option key={t}>{t}</option>
        ))}
      </Select>
      <Select
        label="Purpose"
        value={filters.purpose}
        onChange={(e) => set("purpose", e.target.value)}
      >
        <option value="">Sale, Rent or Lease</option>
        {PROPERTY_PURPOSES.map((p) => (
          <option key={p}>{p}</option>
        ))}
      </Select>
      <Select
        label="Budget Range"
        value={String(filters.budgetIndex)}
        onChange={(e) => set("budgetIndex", Number(e.target.value))}
      >
        {BUDGET_RANGES.map((b, i) => (
          <option key={b.label} value={i}>
            {b.label}
          </option>
        ))}
      </Select>
      <Input
        label="Min Land Size (Perches)"
        type="number"
        inputMode="decimal"
        placeholder="Any"
        value={filters.minLandSize}
        onChange={(e) => set("minLandSize", e.target.value)}
      />
      <div className="grid grid-cols-2 gap-3">
        <Select
          label="Bedrooms"
          value={filters.bedrooms}
          onChange={(e) => set("bedrooms", e.target.value)}
        >
          <option value="">Any</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n}+
            </option>
          ))}
        </Select>
        <Select
          label="Bathrooms"
          value={filters.bathrooms}
          onChange={(e) => set("bathrooms", e.target.value)}
        >
          <option value="">Any</option>
          {[1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>
              {n}+
            </option>
          ))}
        </Select>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-slate-700">
          Amenities
        </legend>
        <div className="flex flex-wrap gap-2">
          {AMENITY_OPTIONS.slice(0, 8).map((a) => {
            const active = filters.amenities.includes(a);
            return (
              <button
                key={a}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  set(
                    "amenities",
                    active
                      ? filters.amenities.filter((x) => x !== a)
                      : [...filters.amenities, a]
                  )
                }
                className={cn(
                  "cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  active
                    ? "border-navy-600 bg-navy-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-navy-300"
                )}
              >
                {a}
              </button>
            );
          })}
        </div>
      </fieldset>

      <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-medium text-slate-700 select-none">
        <input
          type="checkbox"
          checked={filters.verifiedOnly}
          onChange={(e) => set("verifiedOnly", e.target.checked)}
          className="size-4 accent-navy-700"
        />
        <ShieldCheck className="size-4 text-emerald-600" aria-hidden />
        Verified listings only
      </label>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => onChange(defaultFilters)}
        className="w-full"
      >
        <RotateCcw aria-hidden />
        Reset all filters
      </Button>
    </div>
  );
}
