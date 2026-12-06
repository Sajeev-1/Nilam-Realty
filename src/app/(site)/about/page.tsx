import type { Metadata } from "next";
import Image from "next/image";
import {
  Award,
  BadgeCheck,
  Building2,
  ClipboardCheck,
  Compass,
  Eye,
  FileSearch,
  Handshake,
  Lock,
  MapPinned,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { ContactBanner } from "@/components/home/ContactBanner";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Nilam Realty Holdings helps buyers, sellers, and property owners discover and manage real estate opportunities across Sri Lanka — with trust, transparency, and owner privacy at the core.",
};

const values = [
  { icon: ShieldCheck, title: "Trust", text: "Verified listings and honest guidance — no inflated prices, no surprises." },
  { icon: Eye, title: "Transparency", text: "Clear pricing, clear documents, and clear communication at every step." },
  { icon: Handshake, title: "Professional Guidance", text: "A trained team walks with you from first inquiry to final signature." },
  { icon: MapPinned, title: "Local Expertise", text: "Deep knowledge of Sri Lankan districts, land values, and regulations." },
  { icon: Lock, title: "Owner Privacy", text: "Owner contact details stay protected. We manage all buyer communication." },
];

const verificationSteps = [
  { icon: ClipboardCheck, title: "Property details reviewed", text: "Every submission is checked for accuracy and completeness." },
  { icon: FileSearch, title: "Documents checked", text: "Deeds, survey plans, and approvals reviewed with the owner." },
  { icon: MapPinned, title: "Location & features verified", text: "We confirm access, boundaries, and key features of the property." },
  { icon: BadgeCheck, title: "Approved by admin", text: "Only after review does a listing earn its verified badge and go live." },
];

const team = [
  { icon: Building2, name: "Listings & Valuation", text: "Pricing guidance and professional listing preparation for every property type." },
  { icon: Users, name: "Buyer Relations", text: "Fast, friendly responses on phone and WhatsApp — and guided viewings islandwide." },
  { icon: Award, name: "Documentation & Legal Liaison", text: "Support with deeds, titles, and bank loan eligibility questions." },
];

export default function AboutPage() {
  return (
    <>
      {/* Brand hero */}
      <section className="relative overflow-hidden bg-navy-950 py-16 md:py-24">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -top-24 left-1/4 size-96 rounded-full bg-gold-500/10 blur-3xl" />
          <div className="absolute -right-24 bottom-0 size-96 rounded-full bg-navy-500/30 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <span className="mx-auto flex size-24 items-center justify-center overflow-hidden rounded-3xl bg-white shadow-2xl">
            <Image
              src="/images/nilam-logo.png"
              alt="Nilam Realty Holdings logo"
              width={96}
              height={96}
              className="size-full scale-125 object-contain"
              priority
            />
          </span>
          <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-white md:text-5xl">
            Nilam Realty Holdings
          </h1>
          <p className="mt-3 font-display text-lg text-gold-300 italic">
            Turning Property Dreams Into Realty
          </p>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-navy-100 md:text-lg">
            We help buyers, sellers, and property owners discover and manage
            real estate opportunities across Sri Lanka — from residential lands
            in the Colombo suburbs to tea estates in the hill country and
            beachfront villas on the southern coast.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section aria-label="Mission and vision" className="py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
            <span className="flex size-12 items-center justify-center rounded-xl bg-navy-800 text-gold-400">
              <Target className="size-6" aria-hidden />
            </span>
            <h2 className="mt-4 text-xl font-bold text-navy-900">Our Mission</h2>
            <p className="mt-3 leading-relaxed text-slate-600">
              To make buying and selling property in Sri Lanka safe, simple,
              and professional — by verifying every listing, protecting every
              owner, and guiding every buyer with honest local expertise.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
            <span className="flex size-12 items-center justify-center rounded-xl bg-gold-500 text-navy-950">
              <Compass className="size-6" aria-hidden />
            </span>
            <h2 className="mt-4 text-xl font-bold text-navy-900">Our Vision</h2>
            <p className="mt-3 leading-relaxed text-slate-600">
              To be Sri Lanka&apos;s most trusted property marketplace — the
              first name families, investors, and estate owners think of when
              it&apos;s time to buy, sell, or lease.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section aria-label="Our values" className="bg-sand-50/70 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader eyebrow="What We Stand For" title="Our Values" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {values.map((v) => (
              <div
                key={v.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-card"
              >
                <span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                  <v.icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-3 text-sm font-bold text-navy-900">{v.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Verification process */}
      <section aria-label="Verification process" className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Quality You Can Trust"
            title="How We Verify Every Listing"
            description="A listing only earns the Nilam Realty verified badge after our four-step review."
          />
          <ol className="grid gap-5 md:grid-cols-4">
            {verificationSteps.map((s, i) => (
              <li
                key={s.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-gold-100 text-gold-700">
                    <s.icon className="size-5" aria-hidden />
                  </span>
                  <span className="text-3xl font-bold text-slate-100">{i + 1}</span>
                </div>
                <h3 className="mt-4 text-sm font-bold text-navy-900">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Privacy explainer */}
      <section aria-label="Owner privacy" className="px-4 pb-16 sm:px-6 md:pb-24 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-navy-950 shadow-2xl">
          <div className="grid items-center gap-8 p-8 md:grid-cols-[auto_1fr] md:p-12">
            <span className="flex size-20 items-center justify-center rounded-3xl bg-gold-500 text-navy-950 shadow-lg">
              <Lock className="size-10" aria-hidden />
            </span>
            <div>
              <h2 className="font-display text-2xl font-bold text-white md:text-3xl">
                Why Owner Contact Details Are Protected
              </h2>
              <p className="mt-4 max-w-3xl leading-relaxed text-navy-100">
                When owners list directly with their personal numbers, they face
                endless calls, lowball offers, and even security risks. Nilam
                Realty Holdings manages all buyer communication instead — we
                screen inquiries, arrange accompanied viewings, and bring owners
                only serious, qualified buyers. Owners stay private; buyers get
                professional service. Everyone wins.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team / services */}
      <section aria-label="Our team" className="bg-sand-50/70 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="People Behind the Promise"
            title="A Team Built Around Your Property"
          />
          <div className="grid gap-5 md:grid-cols-3">
            {team.map((t) => (
              <div
                key={t.name}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card"
              >
                <span className="flex size-12 items-center justify-center rounded-xl bg-navy-800 text-gold-400">
                  <t.icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-4 text-base font-semibold text-navy-900">{t.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{t.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Button href="/properties" variant="primary" size="lg">
              Browse Properties
            </Button>
            <Button href="/contact" variant="gold" size="lg">
              Contact Our Team
            </Button>
          </div>
        </div>
      </section>

      <ContactBanner />
    </>
  );
}
