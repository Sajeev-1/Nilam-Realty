import {
  CalendarCheck2,
  ClipboardCheck,
  Handshake,
  Home,
  MessagesSquare,
  Search,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";

const buyerSteps = [
  { icon: Search, title: "Browse verified properties", text: "Search lands, homes, and estates that our team has already reviewed." },
  { icon: MessagesSquare, title: "Contact Nilam Realty Holdings", text: "Call, WhatsApp, or send an inquiry — we respond fast." },
  { icon: CalendarCheck2, title: "Schedule property viewing", text: "We arrange and accompany your visit at a time that suits you." },
  { icon: Handshake, title: "Get guided support", text: "From negotiation to documents, our team guides you to closing." },
];

const ownerSteps = [
  { icon: Upload, title: "Submit your property", text: "Add your land or home details through the owner dashboard." },
  { icon: ClipboardCheck, title: "Admin review", text: "Our team verifies details and documents before anything goes public." },
  { icon: Home, title: "Listing published", text: "Your property goes live with professional presentation." },
  { icon: ShieldCheck, title: "We handle buyer inquiries", text: "Your contact details stay private — we manage every buyer." },
];

function StepColumn({
  label,
  steps,
}: {
  label: string;
  steps: typeof buyerSteps;
}) {
  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8">
      <p className="mb-6 inline-flex rounded-full bg-navy-800 px-4 py-1.5 text-xs font-bold tracking-[0.15em] text-gold-300 uppercase">
        {label}
      </p>
      <ol className="space-y-6">
        {steps.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gold-100 text-gold-700">
                <s.icon className="size-5" aria-hidden />
              </span>
              {i < steps.length - 1 && (
                <span className="mt-2 w-px flex-1 bg-slate-200" aria-hidden />
              )}
            </div>
            <div className="pb-1">
              <p className="text-sm font-bold text-navy-900">
                <span className="mr-1.5 text-gold-600">{i + 1}.</span>
                {s.title}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function HowItWorks() {
  return (
    <section aria-label="How it works" className="py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Simple & Transparent"
          title="How It Works"
          description="Whether you're buying your first land or listing a family estate, the process is clear from day one."
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <StepColumn label="For Buyers" steps={buyerSteps} />
          <StepColumn label="For Owners" steps={ownerSteps} />
        </div>
      </div>
    </section>
  );
}
