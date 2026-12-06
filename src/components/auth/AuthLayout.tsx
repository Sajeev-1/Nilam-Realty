import { CheckCircle2 } from "lucide-react";
import { COMPANY } from "@/lib/constants";
import { Logo } from "@/components/layout/Logo";

const trustPoints = [
  "Your contact details stay private from public buyers",
  "Every listing is reviewed before publishing",
  "Our team coordinates inquiries and property viewings",
  "Built for Sri Lankan land, home, estate, and commercial listings",
];

const stats = [
  { value: "250+", label: "Verified Listings" },
  { value: "18+", label: "Districts" },
  { value: "Fast", label: "WhatsApp Support" },
];

/** Abstract CSS skyline used as a soft brand motif behind the panel copy. */
const skyline = [56, 96, 72, 128, 88, 148, 104, 64, 116, 80, 136, 60];

type AuthLayoutProps = {
  children: React.ReactNode;
};

/**
 * Full-screen auth shell: branded visual panel on the left (desktop only)
 * and the form column on the right. Mobile collapses to a single column
 * with a compact brand intro above the card.
 */
export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[1.15fr_1fr]">
      {/* Left — branded visual panel */}
      <aside className="relative hidden overflow-hidden bg-navy-950 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute inset-0 bg-gradient-to-br from-navy-900 via-navy-950 to-navy-950" />
          <div className="absolute -top-32 -left-24 size-96 rounded-full bg-navy-500/25 blur-3xl" />
          <div className="absolute right-0 bottom-24 size-80 rounded-full bg-gold-500/15 blur-3xl" />
          {/* Abstract building silhouettes */}
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 px-10 opacity-[0.07]">
            {skyline.map((h, i) => (
              <div
                key={i}
                className="w-full rounded-t-md bg-white"
                style={{ height: h }}
              />
            ))}
          </div>
        </div>

        <div className="relative flex flex-1 flex-col justify-center px-10 py-12 xl:px-16">
          <Logo onDark size="md" />

          <p className="mt-8 inline-flex w-fit items-center rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-gold-300">
            {COMPANY.tagline}
          </p>

          <h1 className="mt-5 max-w-xl font-display text-3xl font-bold tracking-tight text-balance text-white xl:text-4xl">
            Manage your property listings with Nilam Realty Holdings
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-navy-100 xl:text-base">
            Create an owner account to submit properties, track listing status,
            and let our real estate team manage buyer inquiries professionally.
          </p>

          <ul className="mt-8 space-y-3">
            {trustPoints.map((point) => (
              <li
                key={point}
                className="flex items-start gap-3 text-sm text-navy-100"
              >
                <CheckCircle2
                  className="mt-0.5 size-4.5 shrink-0 text-gold-400"
                  aria-hidden
                />
                {point}
              </li>
            ))}
          </ul>

          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 backdrop-blur-sm"
              >
                <dt className="order-last mt-1 text-xs text-navy-200">
                  {stat.label}
                </dt>
                <dd className="font-display text-2xl font-bold text-gold-300">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </aside>

      {/* Right — form column */}
      <div className="flex min-h-dvh flex-col bg-sand-50 lg:min-h-0">
        {/* Compact brand intro on mobile */}
        <div className="flex flex-col items-center gap-3 px-4 pt-10 pb-2 text-center lg:hidden">
          <Logo size="md" href="/" />
          <p className="text-xs font-semibold tracking-wide text-gold-700 uppercase">
            {COMPANY.tagline}
          </p>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:py-12">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
