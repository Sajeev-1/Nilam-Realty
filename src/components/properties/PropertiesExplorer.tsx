"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Rows3,
  SearchX,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { Property } from "@/types/property";
import { BUDGET_RANGES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { EmptyState } from "@/components/ui/EmptyState";
import { PropertyCard } from "@/components/properties/PropertyCard";
import {
  PropertyFilters,
  defaultFilters,
  type PropertyFilterState,
} from "@/components/properties/PropertyFilters";

type SortKey = "newest" | "price-asc" | "price-desc" | "featured";

const PAGE_SIZE = 12;

export function PropertiesExplorer({
  properties,
  initialFilters,
}: {
  /** Published properties fetched server-side from the privacy-safe view. */
  properties: Property[];
  initialFilters?: Partial<PropertyFilterState>;
}) {
  const [filters, setFiltersState] = useState<PropertyFilterState>({
    ...defaultFilters,
    ...initialFilters,
  });
  const [sort, setSortState] = useState<SortKey>("featured");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [page, setPage] = useState(1);

  // Any change to filters or sort resets pagination.
  const setFilters = (f: PropertyFilterState) => {
    setFiltersState(f);
    setPage(1);
  };
  const setSort = (s: SortKey) => {
    setSortState(s);
    setPage(1);
  };

  const results = useMemo(() => {
    const budget = BUDGET_RANGES[filters.budgetIndex] ?? BUDGET_RANGES[0];
    const kw = filters.keyword.trim().toLowerCase();

    const filtered = properties.filter((p) => {
      if (
        kw &&
        ![p.title, p.city, p.district, p.type, p.description]
          .join(" ")
          .toLowerCase()
          .includes(kw)
      )
        return false;
      if (filters.district && p.district !== filters.district) return false;
      if (filters.type && p.type !== filters.type) return false;
      if (filters.purpose && p.purpose !== filters.purpose) return false;
      if (p.price < budget.min || p.price > budget.max) return false;
      if (filters.minLandSize) {
        const min = Number(filters.minLandSize);
        const sizeInPerches =
          p.landSize == null
            ? null
            : p.landUnit === "Acres"
              ? p.landSize * 160
              : p.landSize;
        if (sizeInPerches == null || sizeInPerches < min) return false;
      }
      if (filters.bedrooms && (p.bedrooms ?? 0) < Number(filters.bedrooms))
        return false;
      if (filters.bathrooms && (p.bathrooms ?? 0) < Number(filters.bathrooms))
        return false;
      if (
        filters.amenities.length > 0 &&
        !filters.amenities.every((a) => p.amenities.includes(a))
      )
        return false;
      if (filters.verifiedOnly && !p.isVerified) return false;
      return true;
    });

    return filtered.sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "newest":
          return b.createdAt.localeCompare(a.createdAt);
        case "featured":
        default:
          return (
            Number(b.isFeatured) - Number(a.isFeatured) ||
            b.createdAt.localeCompare(a.createdAt)
          );
      }
    });
  }, [properties, filters, sort]);

  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageResults = results.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
      <div className="flex gap-8">
        {/* Desktop filter sidebar */}
        <aside
          aria-label="Property filters"
          className="hidden w-72 shrink-0 lg:block"
        >
          <div className="sticky top-24 max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card nice-scroll">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-bold tracking-wide text-navy-900 uppercase">
              <SlidersHorizontal className="size-4 text-gold-600" aria-hidden />
              Refine Search
            </h2>
            <PropertyFilters filters={filters} onChange={setFilters} />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Toolbar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              <span className="font-bold text-navy-900">{results.length}</span>{" "}
              propert{results.length === 1 ? "y" : "ies"} found
            </p>
            <div className="flex items-center gap-2.5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setDrawerOpen(true)}
                className="lg:hidden"
              >
                <SlidersHorizontal aria-hidden />
                Filters
              </Button>
              <Select
                aria-label="Sort properties"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="h-9 w-44 text-xs"
              >
                <option value="featured">Featured first</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </Select>
              <div
                role="group"
                aria-label="Toggle layout"
                className="hidden overflow-hidden rounded-xl border border-slate-200 sm:flex"
              >
                <button
                  type="button"
                  aria-label="Grid view"
                  aria-pressed={view === "grid"}
                  onClick={() => setView("grid")}
                  className={cn(
                    "flex size-9 cursor-pointer items-center justify-center transition-colors",
                    view === "grid"
                      ? "bg-navy-800 text-white"
                      : "bg-white text-slate-500 hover:bg-slate-50"
                  )}
                >
                  <LayoutGrid className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="List view"
                  aria-pressed={view === "list"}
                  onClick={() => setView("list")}
                  className={cn(
                    "flex size-9 cursor-pointer items-center justify-center transition-colors",
                    view === "list"
                      ? "bg-navy-800 text-white"
                      : "bg-white text-slate-500 hover:bg-slate-50"
                  )}
                >
                  <Rows3 className="size-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Results */}
          {results.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No properties match your filters"
              description="Try widening your budget range or removing a few filters — or tell our team what you're looking for and we'll find it."
              action={
                <div className="flex flex-wrap justify-center gap-2.5">
                  <Button variant="outline" onClick={() => setFilters(defaultFilters)}>
                    Reset Filters
                  </Button>
                  <Button href="/contact" variant="gold">
                    Talk to Nilam Realty
                  </Button>
                </div>
              }
            />
          ) : (
            <div
              className={cn(
                view === "grid"
                  ? "grid gap-6 sm:grid-cols-2 xl:grid-cols-3"
                  : "space-y-5"
              )}
            >
              {pageResults.map((p) => (
                <PropertyCard
                  key={p.id}
                  property={p}
                  variant={view === "list" ? "list" : "grid"}
                  showActions={view === "list"}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {results.length > 0 && totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="mt-10 flex items-center justify-center gap-1.5"
            >
              <button
                type="button"
                aria-label="Previous page"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                className="flex size-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-default disabled:text-slate-300 disabled:hover:bg-white"
              >
                <ChevronLeft className="size-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-current={n === currentPage ? "page" : undefined}
                  onClick={() => setPage(n)}
                  className={cn(
                    "size-10 cursor-pointer rounded-xl text-sm font-semibold transition-colors",
                    n === currentPage
                      ? "bg-navy-800 text-white"
                      : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                  )}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                aria-label="Next page"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
                className="flex size-10 cursor-pointer items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-default disabled:text-slate-300 disabled:hover:bg-white"
              >
                <ChevronRight className="size-4" />
              </button>
            </nav>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-100 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm"
              onClick={() => setDrawerOpen(false)}
              aria-hidden
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Property filters"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
              className="nice-scroll absolute inset-y-0 left-0 w-full max-w-sm overflow-y-auto bg-white p-5 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-bold tracking-wide text-navy-900 uppercase">
                  <SlidersHorizontal className="size-4 text-gold-600" aria-hidden />
                  Refine Search
                </h2>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close filters"
                  className="flex size-10 cursor-pointer items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
                >
                  <X className="size-5" />
                </button>
              </div>
              <PropertyFilters filters={filters} onChange={setFilters} />
              <Button
                variant="gold"
                className="mt-5 w-full"
                onClick={() => setDrawerOpen(false)}
              >
                Show {results.length} result{results.length === 1 ? "" : "s"}
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
