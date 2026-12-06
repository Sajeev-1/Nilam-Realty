"use client";

import { useState } from "react";
import { BadgeCheck, Images, Star } from "lucide-react";
import type { Property } from "@/types/property";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { PropertyImage } from "@/components/ui/PropertyImage";

export function PropertyGallery({ property }: { property: Property }) {
  const [allOpen, setAllOpen] = useState(false);
  const [main, ...rest] = property.images;
  const thumbs = rest.slice(0, 3);

  return (
    <div className="relative">
      <div className="grid gap-2 md:grid-cols-4 md:grid-rows-3 md:gap-3">
        <div className="relative md:col-span-3 md:row-span-3">
          <PropertyImage
            src={main}
            alt={`${property.title} — main photo`}
            className="aspect-[16/10] rounded-2xl md:h-full md:w-full"
          />
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            {property.isVerified && (
              <Badge variant="solid-emerald">
                <BadgeCheck aria-hidden />
                Verified
              </Badge>
            )}
            {property.isFeatured && (
              <Badge variant="solid-gold">
                <Star aria-hidden />
                Featured
              </Badge>
            )}
            <Badge variant="solid-navy">For {property.purpose}</Badge>
          </div>
          <button
            type="button"
            onClick={() => setAllOpen(true)}
            className="absolute right-4 bottom-4 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/30 bg-navy-950/70 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-navy-950/90"
          >
            <Images className="size-4" aria-hidden />
            View all photos ({property.images.length})
          </button>
        </div>

        <div className="hidden md:contents">
          {thumbs.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setAllOpen(true)}
              aria-label={`Open photo ${i + 2} of ${property.title}`}
              className="cursor-pointer overflow-hidden rounded-2xl transition-opacity hover:opacity-90"
            >
              <PropertyImage
                src={src}
                alt={`${property.title} — photo ${i + 2}`}
                className="h-full w-full"
              />
            </button>
          ))}
        </div>
      </div>

      <Modal
        open={allOpen}
        onClose={() => setAllOpen(false)}
        title={`Photos — ${property.title}`}
        className="sm:max-w-3xl"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {property.images.map((src, i) => (
            <PropertyImage
              key={src + i}
              src={src}
              alt={`${property.title} — photo ${i + 1}`}
              className="aspect-[4/3] rounded-xl"
            />
          ))}
        </div>
        <p className="mt-4 text-center text-xs text-slate-400">
          UI demo gallery — sample images only.
        </p>
      </Modal>
    </div>
  );
}
