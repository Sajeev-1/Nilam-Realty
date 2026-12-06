import { Mail, MessageCircle, Phone } from "lucide-react";
import { COMPANY } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";

export function ContactBanner() {
  return (
    <section aria-label="Contact Nilam Realty Holdings" className="bg-sand-50/70 py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card md:grid-cols-2 md:p-12">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-gold-600 uppercase">
              We&apos;re Here to Help
            </p>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-navy-900 md:text-3xl">
              Talk to Nilam Realty Holdings
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 md:text-base">
              Questions about a property, a viewing, or listing your own land?
              Every inquiry is handled by our real estate team.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              <li>
                <a
                  href={COMPANY.phoneHref}
                  className="flex items-center gap-3 font-medium text-slate-700 transition-colors hover:text-navy-700"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
                    <Phone className="size-4.5" aria-hidden />
                  </span>
                  {COMPANY.phone}
                </a>
              </li>
              <li>
                <a
                  href={COMPANY.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 font-medium text-slate-700 transition-colors hover:text-navy-700"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <MessageCircle className="size-4.5" aria-hidden />
                  </span>
                  WhatsApp {COMPANY.whatsapp}
                </a>
              </li>
              <li>
                <a
                  href={COMPANY.emailHref}
                  className="flex items-center gap-3 font-medium text-slate-700 transition-colors hover:text-navy-700"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-gold-100 text-gold-700">
                    <Mail className="size-4.5" aria-hidden />
                  </span>
                  {COMPANY.email}
                </a>
              </li>
            </ul>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            <Button href={COMPANY.phoneHref} size="lg" className="w-full md:w-64">
              <Phone aria-hidden />
              Call Us Now
            </Button>
            <WhatsAppButton size="lg" className="w-full md:w-64" />
            <Button href="/contact" variant="outline" size="lg" className="w-full md:w-64">
              <Mail aria-hidden />
              Send an Inquiry
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
