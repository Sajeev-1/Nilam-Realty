import Link from "next/link";
import {
  BadgeCheck,
  Bath,
  BedDouble,
  Car,
  MapPin,
  Ruler,
  Star,
} from "lucide-react";
import type { Property } from "@/types/property";
import { formatLandSize } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { Button } from "@/components/ui/Button";

type PropertyCardProps = {
  property: Property;
  variant?: "grid" | "list" | "compact";
  showActions?: boolean;
};

export function PropertyCard({
  property,
  variant = "grid",
  showActions = false,
}: PropertyCardProps) {
  const href = `/properties/${property.slug}`;
  const list = variant === "list";
  const compact = variant === "compact";

  return (
    <article
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover",
        property.isFeatured &&
          "border-gold-300 ring-1 ring-gold-300/50 hover:shadow-[0_2px_4px_rgb(16_39_80/0.06),0_20px_40px_-12px_rgb(200_146_42/0.35)]",
        list && "sm:flex"
      )}
    >
      {property.isFeatured && (
        <span
          className="absolute inset-x-0 top-0 z-10 h-1 bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600"
          aria-hidden
        />
      )}
      <Link
        href={href}
        className={cn(
          "relative block",
          list ? "sm:w-80 sm:shrink-0" : "w-full"
        )}
        aria-label={`View details of ${property.title}`}
      >
        <PropertyImage
          src={property.images[0]}
          alt={property.title}
          className={cn(
            compact ? "aspect-[16/10]" : "aspect-[4/3]",
            list && "sm:h-full sm:min-h-56"
          )}
          imgClassName="transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <div className="flex flex-wrap gap-1.5">
            {property.isFeatured && (
              <Badge variant="solid-gold">
                <Star aria-hidden />
                Featured
              </Badge>
            )}
            {property.isVerified && (
              <Badge variant="solid-emerald">
                <BadgeCheck aria-hidden />
                Verified
              </Badge>
            )}
          </div>
          <Badge variant="solid-navy">For {property.purpose}</Badge>
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-navy-950/50 to-transparent"
          aria-hidden
        />
      </Link>

      <div className={cn("flex flex-1 flex-col p-5", compact && "p-4")}>
        <PriceDisplay
          price={property.price}
          purpose={property.purpose}
          size={compact ? "sm" : "md"}
        />
        <h3
          className={cn(
            "mt-1.5 font-semibold text-navy-900",
            compact ? "text-sm" : "text-base"
          )}
        >
          <Link href={href} className="transition-colors hover:text-navy-600">
            {property.title}
          </Link>
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
          <MapPin className="size-3.5 shrink-0 text-gold-600" aria-hidden />
          {property.city}, {property.district} District
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <Ruler className="size-3.5 text-navy-500" aria-hidden />
            {property.landSize != null
              ? formatLandSize(property.landSize, property.landUnit)
              : property.type}
          </span>
          {property.bedrooms != null && (
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="size-3.5 text-navy-500" aria-hidden />
              {property.bedrooms} Beds
            </span>
          )}
          {property.bathrooms != null && (
            <span className="inline-flex items-center gap-1.5">
              <Bath className="size-3.5 text-navy-500" aria-hidden />
              {property.bathrooms} Baths
            </span>
          )}
          {property.parking != null && property.parking > 0 && (
            <span className="inline-flex items-center gap-1.5">
              <Car className="size-3.5 text-navy-500" aria-hidden />
              {property.parking} Parking
            </span>
          )}
        </div>

        {list && (
          <p className="mt-3 hidden text-sm leading-relaxed text-slate-500 sm:line-clamp-2">
            {property.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <Badge variant="navy">{property.type}</Badge>
          {showActions ? (
            <div className="flex gap-2">
              <WhatsAppButton
                size="sm"
                label="WhatsApp"
                message={`Hello Nilam Realty, I'm interested in "${property.title}" (${property.priceLabel}).`}
              />
              <Button href={href} size="sm" variant="outline">
                View Details
              </Button>
            </div>
          ) : (
            <Button href={href} size="sm" variant="outline">
              View Details
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
