import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { COMPANY, NAV_LINKS, PRIVACY_NOTE } from "@/lib/constants";
import { Logo } from "@/components/layout/Logo";

const propertyTypeLinks = [
  "Land",
  "Houses",
  "Apartments",
  "Villas",
  "Commercial",
  "Estates",
];

export function AppFooter() {
  return (
    <footer className="bg-navy-950 text-navy-100">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo onDark size="md" />
            <p className="mt-4 font-display text-sm text-gold-300 italic">
              {COMPANY.tagline}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-navy-200">
              Verified lands, homes, commercial properties, and estates across
              Sri Lanka — every inquiry handled by our professional team.
            </p>
          </div>

          <nav aria-label="Footer quick links">
            <h3 className="mb-4 text-sm font-semibold tracking-wider text-white uppercase">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-gold-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/owner" className="transition-colors hover:text-gold-300">
                  Owner Dashboard
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Property types">
            <h3 className="mb-4 text-sm font-semibold tracking-wider text-white uppercase">
              Property Types
            </h3>
            <ul className="space-y-2.5 text-sm">
              {propertyTypeLinks.map((type) => (
                <li key={type}>
                  <Link
                    href="/properties"
                    className="transition-colors hover:text-gold-300"
                  >
                    {type}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="mb-4 text-sm font-semibold tracking-wider text-white uppercase">
              Contact Us
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={COMPANY.phoneHref}
                  className="flex items-center gap-2.5 transition-colors hover:text-gold-300"
                >
                  <Phone className="size-4 text-gold-400" aria-hidden />
                  {COMPANY.phone}
                </a>
              </li>
              <li>
                <a
                  href={COMPANY.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 transition-colors hover:text-gold-300"
                >
                  <MessageCircle className="size-4 text-gold-400" aria-hidden />
                  WhatsApp {COMPANY.whatsapp}
                </a>
              </li>
              <li>
                <a
                  href={COMPANY.emailHref}
                  className="flex items-center gap-2.5 transition-colors hover:text-gold-300"
                >
                  <Mail className="size-4 text-gold-400" aria-hidden />
                  {COMPANY.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MapPin className="size-4 text-gold-400" aria-hidden />
                {COMPANY.location}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-navy-800 pt-6 md:flex-row md:items-center md:justify-between">
          <p className="flex items-start gap-2 text-xs text-navy-300 md:max-w-xl">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-gold-400" aria-hidden />
            {PRIVACY_NOTE}
          </p>
          <div className="flex flex-col items-start gap-1 text-xs text-navy-400 md:items-end">
            <p>© 2026 {COMPANY.name}. All rights reserved.</p>
            <p>
              Developed by{" "}
              <a
                href="https://www.kajanan.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-gold-300 transition-colors hover:text-gold-200 hover:underline"
              >
                Kajanan
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
