import Image from "next/image";
import { CalendarClock, Lock, Mail, Phone, PhoneCall } from "lucide-react";
import { COMPANY } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";

type ContactInquiryCardProps = {
  propertyTitle?: string;
};

/**
 * Public inquiry card. Deliberately shows ONLY Nilam Realty Holdings
 * contact details — owner contact information is never rendered here.
 */
export function ContactInquiryCard({ propertyTitle }: ContactInquiryCardProps) {
  const waMessage = propertyTitle
    ? `Hello Nilam Realty, I'm interested in "${propertyTitle}". Please share more details.`
    : undefined;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card">
      <div className="bg-navy-950 px-6 py-5 text-center">
        <span className="mx-auto flex size-16 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm">
          <Image
            src="/images/nilam-logo.png"
            alt="Nilam Realty Holdings logo"
            width={64}
            height={64}
            className="size-full scale-125 object-contain"
          />
        </span>
        <p className="mt-3 text-sm font-semibold text-white">
          Managed by Nilam Realty Holdings
        </p>
        <p className="mt-1 text-xs text-navy-300">
          Verified Owner · Owner details protected
        </p>
      </div>

      <div className="space-y-2.5 px-6 py-5 text-sm">
        <a
          href={COMPANY.phoneHref}
          className="flex items-center gap-3 rounded-xl border border-slate-100 px-3.5 py-2.5 font-medium text-slate-700 transition-colors hover:border-navy-200 hover:bg-navy-50"
        >
          <Phone className="size-4 text-navy-600" aria-hidden />
          {COMPANY.phone}
        </a>
        <a
          href={COMPANY.emailHref}
          className="flex items-center gap-3 rounded-xl border border-slate-100 px-3.5 py-2.5 font-medium text-slate-700 transition-colors hover:border-navy-200 hover:bg-navy-50"
        >
          <Mail className="size-4 text-navy-600" aria-hidden />
          {COMPANY.email}
        </a>

        <div className="grid gap-2.5 pt-2">
          <Button href={COMPANY.phoneHref} className="w-full">
            <PhoneCall aria-hidden />
            Call Now
          </Button>
          <WhatsAppButton className="w-full" message={waMessage} />
          <Button href="#inquiry-form" variant="gold" className="w-full">
            <CalendarClock aria-hidden />
            Schedule Viewing
          </Button>
          <Button href="#inquiry-form" variant="outline" className="w-full">
            Request Callback
          </Button>
        </div>

        <p className="flex items-start gap-2 rounded-xl bg-sand-100 px-3.5 py-3 text-xs leading-relaxed text-slate-600">
          <Lock className="mt-0.5 size-3.5 shrink-0 text-gold-700" aria-hidden />
          Owner contact details are protected. Our team will coordinate your
          inquiry and property viewing.
        </p>
      </div>
    </div>
  );
}
