import type { Metadata } from "next";
import {
  BadgeCheck,
  ClipboardCheck,
  Clock,
  CreditCard,
  Globe2,
  Handshake,
  Lock,
  LogIn,
  MessageCircle,
  MessagesSquare,
  PlusCircle,
  Sparkles,
  Star,
  Upload,
} from "lucide-react";
import { COMPANY, FEATURED_LISTING_FEE_LABEL } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { ContactBanner } from "@/components/home/ContactBanner";

export const metadata: Metadata = {
  title: "List Your Property",
  description:
    "List your land, house, commercial property, or estate with Nilam Realty Holdings. Professional presentation, protected privacy, and every buyer inquiry handled for you.",
};

const benefits = [
  {
    icon: Sparkles,
    title: "Professional listing presentation",
    text: "Your property presented with quality photos, clear pricing, and complete details buyers trust.",
  },
  {
    icon: MessagesSquare,
    title: "Inquiries handled for you",
    text: "Every buyer call, WhatsApp message, and viewing request is managed by the Nilam Realty team.",
  },
  {
    icon: Lock,
    title: "Owner privacy protected",
    text: "Your phone number, email, and exact address never appear on the public listing.",
  },
  {
    icon: ClipboardCheck,
    title: "Admin review before publishing",
    text: "Our team verifies your listing details before anything goes live — no surprises.",
  },
  {
    icon: Handshake,
    title: "Documents & viewing support",
    text: "We help coordinate deeds, survey plans, and guided viewings from start to finish.",
  },
  {
    icon: Globe2,
    title: "Islandwide & overseas reach",
    text: "Your property reaches serious local buyers and Sri Lankans investing from abroad.",
  },
];

const steps = [
  { title: "Submit property details", text: "Fill in the guided form from your owner dashboard — it takes about 10 minutes." },
  { title: "Our team reviews", text: "We verify details and documents, and call you if anything needs clarification." },
  { title: "Listing goes live", text: "Your property is published with professional presentation and a verified badge." },
  { title: "We handle buyer inquiries", text: "Sit back — we filter, respond to, and coordinate every buyer for you." },
];

const faqs = [
  {
    q: "Is it free to list my property?",
    a: "Yes. Submitting a listing to Nilam Realty Holdings is free. Our service fee applies only when your property is successfully sold or rented through us.",
  },
  {
    q: "Will buyers see my phone number?",
    a: "No. Your personal contact details are never shown publicly. All buyer inquiries come to Nilam Realty Holdings, and we coordinate with you directly.",
  },
  {
    q: "How long does the review take?",
    a: "Most listings are reviewed and published within 2 working days. We may call you to confirm details or request better photos.",
  },
  {
    q: "Can I list land, estates, and commercial property?",
    a: "Yes — we accept residential land, houses, apartments, villas, commercial buildings, tea and coconut estates, and investment properties.",
  },
  {
    q: "What documents should I have ready?",
    a: "The deed and survey plan are the most important. Building approvals and COC help for houses. Our team will guide you if anything is missing.",
  },
];

export default function ListYourPropertyPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 py-16 md:py-24">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -top-24 right-10 size-96 rounded-full bg-gold-500/15 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 size-96 rounded-full bg-navy-500/30 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold text-gold-300">
            <Upload className="size-3.5" aria-hidden />
            For land, home, estate &amp; commercial owners
          </p>
          <h1 className="mx-auto mt-5 max-w-3xl font-display text-3xl font-bold tracking-tight text-balance text-white md:text-5xl">
            List Your Property With Nilam Realty Holdings
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-navy-100 md:text-lg">
            Whether it&apos;s a residential land in Malabe, a family home in
            Kandy, or a tea estate in Nuwara Eliya — we present it
            professionally, protect your privacy, and handle every buyer for you.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              href="/login?redirect=/owner/properties/new"
              variant="gold"
              size="lg"
            >
              <PlusCircle aria-hidden />
              Start Listing Your Property
            </Button>
            <Button href="/login" variant="outline-light" size="lg">
              <LogIn aria-hidden />
              Already have an owner account? Sign in
            </Button>
          </div>
          <p className="mx-auto mt-6 max-w-xl text-sm text-navy-200">
            Owner accounts help us review listings, coordinate documentation,
            and protect your contact details from public buyers.
          </p>
        </div>
      </section>

      {/* Benefits */}
      <section aria-label="Benefits for owners" className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Why List With Us"
            title="Your Property, Handled Professionally"
            description="Owners across Sri Lanka trust us with lands, homes, estates, and commercial buildings."
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((b) => (
              <div
                key={b.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
              >
                <span className="flex size-12 items-center justify-center rounded-xl bg-gold-100 text-gold-700">
                  <b.icon className="size-6" aria-hidden />
                </span>
                <h3 className="mt-4 text-base font-semibold text-navy-900">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500">{b.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section aria-label="Listing process" className="bg-sand-50/70 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Four Simple Steps"
            title="From Submission to Sold"
          />
          <ol className="grid gap-5 md:grid-cols-4">
            {steps.map((s, i) => (
              <li
                key={s.title}
                className="relative rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-navy-800 text-sm font-bold text-gold-300">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-sm font-bold text-navy-900">{s.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{s.text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 text-center">
            <Button
              href="/login?redirect=/owner/properties/new"
              variant="gold"
              size="lg"
            >
              <PlusCircle aria-hidden />
              Start Listing Your Property
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Listing boost */}
      <section
        aria-label="Boost visibility with Featured Listing"
        className="relative overflow-hidden bg-navy-950 py-16 md:py-24"
      >
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -top-24 -left-24 size-96 rounded-full bg-gold-500/15 blur-3xl" />
          <div className="absolute -right-24 -bottom-32 size-96 rounded-full bg-navy-500/30 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold text-gold-300">
              <Star className="size-3.5" aria-hidden />
              Premium placement for {FEATURED_LISTING_FEE_LABEL}
            </p>
            <h2 className="mx-auto mt-5 max-w-2xl font-display text-3xl font-bold tracking-tight text-balance text-white md:text-4xl">
              Boost Visibility with Featured Listing
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-navy-100">
              For {FEATURED_LISTING_FEE_LABEL}, owners can request Featured
              Listing placement to appear higher in property search results and
              on the homepage after payment verification.
            </p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: CreditCard,
                title: `Pay ${FEATURED_LISTING_FEE_LABEL}`,
                text: "Bank deposit or mobile payment — details shown when you enable the boost.",
              },
              {
                icon: MessageCircle,
                title: "Send Screenshot on WhatsApp",
                text: "Send your payment confirmation screenshot straight to our team.",
              },
              {
                icon: BadgeCheck,
                title: "Admin Verification",
                text: "Nilam Realty Holdings manually verifies every payment.",
              },
              {
                icon: Clock,
                title: "Featured Within 24 Hours",
                text: "Your listing goes gold — top of search and the homepage.",
              },
            ].map((step, i) => (
              <div
                key={step.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-gold-500/15 text-gold-300">
                  <step.icon className="size-5.5" aria-hidden />
                </span>
                <p className="mt-3 text-xs font-bold tracking-[0.18em] text-gold-400 uppercase">
                  Step {i + 1}
                </p>
                <h3 className="mt-1 text-base font-semibold text-white">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-navy-200">{step.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button
              href="/login?redirect=/owner/properties/new"
              variant="gold"
              size="lg"
            >
              <PlusCircle aria-hidden />
              Start Listing Your Property
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-label="Frequently asked questions" className="py-16 md:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="Owner FAQ"
            title="Common Questions From Owners"
          />
          <div className="space-y-3">
            {faqs.map((f) => (
              <details
                key={f.q}
                className="group rounded-2xl border border-slate-200/80 bg-white shadow-card open:shadow-card-hover"
              >
                <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-sm font-semibold text-navy-900 select-none">
                  {f.q}
                  <span className="text-xl leading-none text-gold-600 transition-transform duration-200 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-slate-500">
            Still unsure? Message us on WhatsApp at{" "}
            <a
              href={COMPANY.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-navy-700 hover:underline"
            >
              {COMPANY.whatsapp}
            </a>{" "}
            — we&apos;re happy to talk it through.
          </p>
          <div className="mt-4 flex justify-center">
            <WhatsAppButton label="Chat With Our Team" />
          </div>
        </div>
      </section>

      <ContactBanner />
    </>
  );
}
