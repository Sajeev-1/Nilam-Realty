"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  Building2,
  MapPin,
  MessageCircle,
  PlusCircle,
  Search,
} from "lucide-react";
import { BUDGET_RANGES, COMPANY, DISTRICTS, PROPERTY_TYPES } from "@/lib/constants";
import { heroStats } from "@/data/stats";
import type { Property } from "@/types/property";
import { Button } from "@/components/ui/Button";
import { PropertyImage } from "@/components/ui/PropertyImage";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
};

export function HeroSection({ heroProperty }: { heroProperty: Property | null }) {
  const router = useRouter();
  const [keyword, setKeyword] = useState("");
  const [district, setDistrict] = useState("");
  const [type, setType] = useState("");
  const [budget, setBudget] = useState("0");

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword) params.set("keyword", keyword);
    if (district) params.set("district", district);
    if (type) params.set("type", type);
    if (budget !== "0") params.set("budget", budget);
    router.push(`/properties${params.size ? `?${params}` : ""}`);
  };

  return (
    <section className="relative overflow-hidden bg-navy-950">
      {/* Ambient gradient shapes */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -top-32 -left-32 size-[500px] rounded-full bg-navy-600/30 blur-3xl" />
        <div className="absolute -right-40 top-1/3 size-[560px] rounded-full bg-gold-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-[600px] rounded-full bg-navy-500/20 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_0%,rgba(11,26,56,0.6)_100%)]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 lg:px-8 lg:pt-24 lg:pb-28">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <motion.p
              {...fadeUp}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-gold-300"
            >
              <BadgeCheck className="size-3.5" aria-hidden />
              Sri Lanka&apos;s trusted property partner
            </motion.p>

            <motion.h1
              {...fadeUp}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="mt-5 font-display text-4xl leading-[1.1] font-bold tracking-tight text-balance text-white sm:text-5xl lg:text-6xl"
            >
              Find Verified Land &amp; Homes Across{" "}
              <span className="bg-gradient-to-r from-gold-300 to-gold-500 bg-clip-text text-transparent">
                Sri Lanka
              </span>
            </motion.h1>

            <motion.p
              {...fadeUp}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="mt-5 max-w-xl text-base leading-relaxed text-navy-100 sm:text-lg"
            >
              Discover trusted properties managed by Nilam Realty Holdings.
              From residential lands to luxury homes and estates, every inquiry
              is handled by our professional real estate team.
            </motion.p>

            <motion.div
              {...fadeUp}
              transition={{ duration: 0.55, delay: 0.24 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Button href="/properties" variant="gold" size="lg">
                <Building2 aria-hidden />
                Browse Properties
              </Button>
              <Button href="/list-your-property" variant="outline-light" size="lg">
                <PlusCircle aria-hidden />
                List Your Property
              </Button>
              <Button href={COMPANY.whatsappHref} external variant="whatsapp" size="lg">
                <MessageCircle aria-hidden />
                WhatsApp Us
              </Button>
            </motion.div>

            {/* Search panel */}
            <motion.form
              {...fadeUp}
              transition={{ duration: 0.55, delay: 0.32 }}
              onSubmit={search}
              aria-label="Search properties"
              className="mt-10 rounded-2xl border border-white/10 bg-white/95 p-4 shadow-2xl backdrop-blur-md sm:p-5"
            >
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-slate-500">
                    Keyword
                  </span>
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Land in Malabe…"
                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-500 focus:outline-2 focus:outline-navy-500/20"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-slate-500">
                    District
                  </span>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="h-11 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-navy-500 focus:outline-2 focus:outline-navy-500/20"
                  >
                    <option value="">Any district</option>
                    {DISTRICTS.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-slate-500">
                    Property Type
                  </span>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="h-11 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-navy-500 focus:outline-2 focus:outline-navy-500/20"
                  >
                    <option value="">Any type</option>
                    {PROPERTY_TYPES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold text-slate-500">
                    Budget Range
                  </span>
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="h-11 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-navy-500 focus:outline-2 focus:outline-navy-500/20"
                  >
                    {BUDGET_RANGES.map((b, i) => (
                      <option key={b.label} value={i}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <Button type="submit" variant="primary" size="lg" className="mt-3 w-full">
                <Search aria-hidden />
                Search Properties
              </Button>
            </motion.form>
          </div>

          {/* Visual column */}
          <div className="relative hidden lg:block">
            {heroProperty && (
              <motion.div
                initial={{ opacity: 0, y: 32, rotate: 1.5 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="relative ml-auto w-[88%] overflow-hidden rounded-3xl border border-white/10 shadow-2xl"
              >
                <PropertyImage
                  src={heroProperty.images[0]}
                  alt={heroProperty.title}
                  className="aspect-[4/5]"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-950/90 via-navy-950/40 to-transparent p-5 pt-16">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-gold-300">
                    <MapPin className="size-3.5" aria-hidden />
                    {heroProperty.city}, {heroProperty.district}
                  </p>
                  <p className="mt-1 text-base font-semibold text-white">
                    {heroProperty.title}
                  </p>
                  <p className="mt-0.5 text-lg font-bold text-gold-400">
                    {heroProperty.priceLabel}
                  </p>
                </div>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="absolute top-10 -left-2 rounded-2xl border border-white/10 bg-white/10 px-5 py-4 shadow-xl backdrop-blur-md"
            >
              <p className="text-2xl font-bold text-white">250+</p>
              <p className="text-xs font-medium text-navy-100">Verified Listings</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.65 }}
              className="absolute -right-1 bottom-24 rounded-2xl border border-white/10 bg-white/10 px-5 py-4 shadow-xl backdrop-blur-md"
            >
              <p className="text-2xl font-bold text-white">1,200+</p>
              <p className="text-xs font-medium text-navy-100">Buyer Inquiries</p>
            </motion.div>
          </div>
        </div>

        {/* Stats row */}
        <motion.dl
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-14 grid grid-cols-2 gap-4 border-t border-white/10 pt-8 sm:grid-cols-4"
        >
          {heroStats.map((s) => (
            <div key={s.label} className="text-center sm:text-left">
              <dd className="text-2xl font-bold text-gold-400 sm:text-3xl">{s.value}</dd>
              <dt className="mt-1 text-xs font-medium text-navy-200 sm:text-sm">
                {s.label}
              </dt>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}
