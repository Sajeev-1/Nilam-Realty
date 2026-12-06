"use client";

import { motion } from "framer-motion";
import {
  Building2,
  CheckCircle2,
  Clock3,
  Mail,
  Star,
  TrendingDown,
  TrendingUp,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const iconMap: Record<string, LucideIcon> = {
  building: Building2,
  clock: Clock3,
  check: CheckCircle2,
  mail: Mail,
  users: Users,
  trending: TrendingUp,
  star: Star,
};

type StatCardProps = {
  label: string;
  value: string;
  trend?: string;
  trendUp?: boolean;
  icon?: string;
  index?: number;
};

export function StatCard({
  label,
  value,
  trend,
  trendUp = true,
  icon = "building",
  index = 0,
}: StatCardProps) {
  const Icon = iconMap[icon] ?? Building2;
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: index * 0.06, ease: "easeOut" }}
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-1.5 text-3xl font-bold tracking-tight text-navy-900 tabular-nums">
            {value}
          </p>
        </div>
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
          <Icon className="size-5" aria-hidden />
        </span>
      </div>
      {trend && (
        <p
          className={cn(
            "mt-3 inline-flex items-center gap-1 text-xs font-semibold",
            trendUp ? "text-emerald-600" : "text-amber-600"
          )}
        >
          {trendUp ? (
            <TrendingUp className="size-3.5" aria-hidden />
          ) : (
            <TrendingDown className="size-3.5" aria-hidden />
          )}
          {trend}
        </p>
      )}
    </motion.div>
  );
}
