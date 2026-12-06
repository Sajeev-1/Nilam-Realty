import {
  BadgeCheck,
  FileText,
  Lock,
  MapPinned,
  MessageCircle,
  Users,
} from "lucide-react";
import { SectionHeader } from "@/components/ui/SectionHeader";

const features = [
  {
    icon: BadgeCheck,
    title: "Verified Listings",
    description:
      "Every property is reviewed by our team — details, documents, and photos — before it goes live.",
  },
  {
    icon: Lock,
    title: "Owner Details Protected",
    description:
      "Owner contact details never appear publicly. All inquiries are handled through Nilam Realty Holdings.",
  },
  {
    icon: Users,
    title: "Professional Viewing Support",
    description:
      "Our agents coordinate and accompany property viewings so both buyers and owners feel secure.",
  },
  {
    icon: MapPinned,
    title: "Local Market Expertise",
    description:
      "We know Sri Lankan land values street by street — from Colombo suburbs to hill country estates.",
  },
  {
    icon: FileText,
    title: "Clear Documentation Guidance",
    description:
      "Deeds, survey plans, and approvals explained in plain language, with guidance at every step.",
  },
  {
    icon: MessageCircle,
    title: "Fast WhatsApp Response",
    description:
      "Message us on WhatsApp and get a response from a real team member — usually within the hour.",
  },
];

export function WhyChooseUs() {
  return (
    <section aria-label="Why choose Nilam Realty Holdings" className="py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="The Nilam Difference"
          title="Why Choose Nilam Realty Holdings"
          description="A safer, more professional way to buy and sell property in Sri Lanka."
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover"
            >
              <span className="flex size-12 items-center justify-center rounded-xl bg-gradient-to-br from-navy-800 to-navy-600 text-gold-400 shadow-sm">
                <f.icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-4 text-base font-semibold text-navy-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {f.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
