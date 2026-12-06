import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Check,
  CheckCircle2,
  MapPin,
  MessageCircle,
  PhoneCall,
  Star,
  X,
} from "lucide-react";
import { COMPANY } from "@/lib/constants";
import {
  fetchPublishedProperty,
  fetchSimilarProperties,
  recordPropertyView,
} from "@/lib/db/public";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Button } from "@/components/ui/Button";
import { FeaturePill } from "@/components/ui/FeaturePill";
import { MockMap } from "@/components/ui/MockMap";
import { PriceDisplay } from "@/components/ui/PriceDisplay";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { PropertyGallery } from "@/components/properties/PropertyGallery";
import { PropertyStats } from "@/components/properties/PropertyStats";
import { ContactInquiryCard } from "@/components/properties/ContactInquiryCard";
import { SimilarProperties } from "@/components/properties/SimilarProperties";
import { InquiryForm } from "@/components/forms/InquiryForm";

type Params = Promise<{ id: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { id } = await params;
  const property = await fetchPublishedProperty(id);
  if (!property) return { title: "Property Not Found" };
  return {
    title: `${property.title} — ${property.priceLabel}`,
    description: property.description.slice(0, 155),
  };
}

const legalLabels: Record<string, string> = {
  deedAvailable: "Deed Available",
  surveyPlanAvailable: "Survey Plan Available",
  clearTitle: "Clear Title",
  buildingApproval: "Building Approval",
  cocAvailable: "COC Available",
  roadAccess: "Road Access",
  electricity: "Electricity",
  water: "Water",
  bankLoanEligible: "Bank Loan Eligible",
};

export default async function PropertyDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const property = await fetchPublishedProperty(id);
  if (!property) notFound();

  const similar = await fetchSimilarProperties(property);
  // Best-effort view counter; never blocks rendering on failure.
  recordPropertyView(property.slug).catch(() => {});

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Properties", href: "/properties" },
            { label: property.title },
          ]}
        />

        <div className="mt-5">
          <PropertyGallery property={property} />
        </div>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
          {/* Main column */}
          <div className="min-w-0">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-navy-900 md:text-4xl">
                  {property.title}
                </h1>
                <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500 md:text-base">
                  <MapPin className="size-4 text-gold-600" aria-hidden />
                  {property.city}, {property.district} District, Sri Lanka
                </p>
              </div>
              <div className="text-right">
                <PriceDisplay price={property.price} purpose={property.purpose} size="lg" />
                <p className="mt-1 text-xs text-slate-400">
                  Listed {formatDate(property.createdAt)}
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {property.isFeatured && (
                <Badge variant="solid-gold">
                  <Star aria-hidden />
                  Featured Listing
                </Badge>
              )}
              <Badge variant="navy">{property.type}</Badge>
              <Badge variant="gold">For {property.purpose}</Badge>
              {property.isVerified && <Badge variant="emerald">Verified Listing</Badge>}
              <Badge variant="slate">Owner details protected</Badge>
            </div>

            {property.isFeatured && (
              <p className="mt-4 flex items-center gap-2.5 rounded-xl border border-gold-200 bg-gradient-to-r from-gold-50 to-sand-50 px-4 py-3 text-sm font-medium text-gold-900">
                <Star className="size-4.5 shrink-0 text-gold-600" aria-hidden />
                This property is currently featured for higher visibility.
              </p>
            )}

            {/* Key stats */}
            <div className="mt-8">
              <PropertyStats property={property} />
            </div>

            {/* Description */}
            <section aria-label="Description" className="mt-10">
              <h2 className="text-xl font-bold text-navy-900">About This Property</h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                {property.description}
              </p>
            </section>

            {/* Features */}
            <section aria-label="Key features" className="mt-8">
              <h2 className="text-xl font-bold text-navy-900">Key Features</h2>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {property.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-emerald-600" aria-hidden />
                    {f}
                  </li>
                ))}
              </ul>
            </section>

            {/* Amenities */}
            {property.amenities.length > 0 && (
              <section aria-label="Amenities" className="mt-8">
                <h2 className="text-xl font-bold text-navy-900">Amenities</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {property.amenities.map((a) => (
                    <FeaturePill key={a} label={a} icon={Check} />
                  ))}
                </div>
              </section>
            )}

            {/* Legal checklist */}
            <section aria-label="Legal and documents" className="mt-8">
              <h2 className="text-xl font-bold text-navy-900">
                Legal &amp; Documentation
              </h2>
              <dl className="mt-4 grid gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card sm:grid-cols-2">
                {Object.entries(property.legalChecklist).map(([key, ok]) => (
                  <div key={key} className="flex items-center gap-2.5 text-sm">
                    {ok ? (
                      <span className="flex size-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                        <Check className="size-3.5" aria-hidden />
                      </span>
                    ) : (
                      <span className="flex size-6 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <X className="size-3.5" aria-hidden />
                      </span>
                    )}
                    <dt className={ok ? "font-medium text-slate-700" : "text-slate-400"}>
                      {legalLabels[key] ?? key}
                    </dt>
                    <dd className="sr-only">{ok ? "Yes" : "No"}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-2 text-xs text-slate-400">
                Document details verified during our listing review. Ask our team
                for guidance on any item.
              </p>
            </section>

            {/* Location */}
            <section aria-label="Location" className="mt-10">
              <h2 className="text-xl font-bold text-navy-900">Location</h2>
              <p className="mt-2 text-sm text-slate-600">{property.addressSummary}</p>
              <MockMap
                label={`${property.city}, ${property.district} District`}
                sublabel="Exact location shared after inquiry — owner privacy protected"
                className="mt-4 min-h-72"
              />
              <h3 className="mt-6 text-base font-semibold text-navy-900">
                What&apos;s Nearby
              </h3>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {property.nearbyPlaces.map((place) => (
                  <li
                    key={place.name}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm shadow-card"
                  >
                    <span className="flex items-center gap-2.5 font-medium text-slate-700">
                      <MapPin className="size-4 shrink-0 text-gold-600" aria-hidden />
                      {place.name}
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-navy-600 tabular-nums">
                      {place.distance}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Inquiry form */}
            <section
              id="inquiry-form"
              aria-label="Send an inquiry"
              className="mt-12 scroll-mt-24 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8"
            >
              <SectionHeader
                eyebrow="Interested?"
                title="Send an Inquiry"
                description="Every inquiry is handled by the Nilam Realty Holdings team — schedule a guided viewing or request a callback."
                align="left"
                className="mb-6 md:mb-8"
              />
              <InquiryForm propertyId={property.id} propertyTitle={property.title} />
            </section>
          </div>

          {/* Sticky inquiry sidebar */}
          <aside aria-label="Contact Nilam Realty Holdings" className="lg:pb-10">
            <div className="lg:sticky lg:top-24">
              <ContactInquiryCard propertyTitle={property.title} />
            </div>
          </aside>
        </div>
      </div>

      <div className="mt-16">
        <SimilarProperties similar={similar} />
      </div>

      {/* Mobile sticky contact bar */}
      <div className="sticky bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-lg gap-2.5">
          <Button href={COMPANY.phoneHref} className="flex-1">
            <PhoneCall aria-hidden />
            Call Now
          </Button>
          <Button
            href={`${COMPANY.whatsappHref}?text=${encodeURIComponent(
              `Hello Nilam Realty, I'm interested in "${property.title}".`
            )}`}
            external
            variant="whatsapp"
            className="flex-1"
          >
            <MessageCircle aria-hidden />
            WhatsApp
          </Button>
        </div>
      </div>
    </>
  );
}
