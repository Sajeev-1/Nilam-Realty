import type { Metadata } from "next";
import { Clock3, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { COMPANY } from "@/lib/constants";
import { MockMap } from "@/components/ui/MockMap";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { ContactForm } from "@/components/forms/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Nilam Realty Holdings — call, WhatsApp, or email our Colombo team about buying, selling, or listing property anywhere in Sri Lanka.",
};

const contactCards = [
  {
    icon: Phone,
    title: "Phone",
    value: COMPANY.phone,
    href: COMPANY.phoneHref,
    note: "Mon–Fri, 9 AM – 6 PM",
  },
  {
    icon: MessageCircle,
    title: "WhatsApp",
    value: COMPANY.whatsapp,
    href: COMPANY.whatsappHref,
    note: "Fastest response",
  },
  {
    icon: Mail,
    title: "Email",
    value: COMPANY.email,
    href: COMPANY.emailHref,
    note: "Replies within 1 business day",
  },
  {
    icon: MapPin,
    title: "Office",
    value: COMPANY.address,
    href: undefined,
    note: "Visits by appointment",
  },
];

const faqs = [
  {
    q: "Can you help me find a property that isn't listed?",
    a: "Yes. Tell us your budget, preferred district, and property type — our team actively sources off-market lands and homes for serious buyers.",
  },
  {
    q: "Do you arrange property viewings?",
    a: "Every viewing is scheduled and accompanied by a Nilam Realty team member, coordinated with the owner on your behalf.",
  },
  {
    q: "How do I contact a property owner directly?",
    a: "Owner contact details are protected on our platform. All communication goes through Nilam Realty Holdings — this keeps owners safe and ensures you get accurate, verified information.",
  },
  {
    q: "Do you assist with bank loans and documentation?",
    a: "We guide buyers on loan eligibility, valuations, and the documents banks require, and connect you with trusted professionals where needed.",
  },
];

export default function ContactPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-950 py-14 md:py-20">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute -top-24 right-10 size-96 rounded-full bg-gold-500/10 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 size-96 rounded-full bg-navy-500/30 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold tracking-tight text-white md:text-5xl">
            Contact Nilam Realty Holdings
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-navy-100">
            Buying, selling, or just exploring? Every inquiry is handled by our
            real estate team — usually within the hour on WhatsApp.
          </p>
        </div>
      </section>

      {/* Contact cards */}
      <section aria-label="Contact channels" className="relative z-10 -mt-8 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {contactCards.map((c) => {
            const Inner = (
              <>
                <span className="flex size-12 items-center justify-center rounded-xl bg-navy-800 text-gold-400">
                  <c.icon className="size-5.5" aria-hidden />
                </span>
                <h2 className="mt-4 text-sm font-bold text-navy-900">{c.title}</h2>
                <p className="mt-1 text-sm font-medium break-words text-slate-700">
                  {c.value}
                </p>
                <p className="mt-1.5 text-xs text-slate-400">{c.note}</p>
              </>
            );
            return c.href ? (
              <a
                key={c.title}
                href={c.href}
                target={c.href.startsWith("http") ? "_blank" : undefined}
                rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
              >
                {Inner}
              </a>
            ) : (
              <div
                key={c.title}
                className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card"
              >
                {Inner}
              </div>
            );
          })}
        </div>
      </section>

      {/* Form + map */}
      <section aria-label="Send us a message" className="py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8">
            <SectionHeader
              eyebrow="Send a Message"
              title="How Can We Help?"
              description="Tell us what you're looking for and we'll get back to you shortly."
              align="left"
              className="mb-6 md:mb-8"
            />
            <ContactForm />
          </div>

          <div className="space-y-6">
            <MockMap
              label="Nilam Realty Holdings — Colombo 03"
              sublabel={COMPANY.address}
              className="min-h-72"
            />
            <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card">
              <h2 className="flex items-center gap-2.5 text-base font-bold text-navy-900">
                <Clock3 className="size-5 text-gold-600" aria-hidden />
                Business Hours
              </h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                {COMPANY.hours.map((h) => (
                  <div key={h.days} className="flex items-center justify-between gap-4">
                    <dt className="text-slate-600">{h.days}</dt>
                    <dd className="font-semibold text-navy-900">{h.time}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="rounded-2xl bg-emerald-600 p-6 text-white shadow-card">
              <h2 className="text-base font-bold">Prefer WhatsApp?</h2>
              <p className="mt-1.5 text-sm text-emerald-50">
                Message us now and a team member will reply — usually within
                the hour during business time.
              </p>
              <WhatsAppButton
                label="Start a WhatsApp Chat"
                className="mt-4 w-full bg-white text-emerald-700 hover:bg-emerald-50"
              />
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-label="Frequently asked questions" className="bg-sand-50/70 py-16 md:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <SectionHeader eyebrow="Quick Answers" title="Frequently Asked Questions" />
          <div className="space-y-3">
            {faqs.map((f) => (
              <details
                key={f.q}
                className="group rounded-2xl border border-slate-200/80 bg-white shadow-card"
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
        </div>
      </section>
    </>
  );
}
