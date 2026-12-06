"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/layout/Logo";

export type SidebarNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
};

type SidebarNavProps = {
  areaLabel: string;
  items: SidebarNavItem[];
  identity: {
    name: string;
    role: string;
    badge?: string;
  };
};

/** Shared dark sidebar body used by both the admin and owner dashboards. */
export function SidebarNav({ areaLabel, items, identity }: SidebarNavProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Sign out failed. Please try again.");
      return;
    }
    toast.success("Signed out.");
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-navy-800/80 px-5 py-5">
        <Logo onDark size="sm" href="/" />
        <p className="mt-3 inline-flex rounded-full bg-navy-800 px-2.5 py-1 text-[10px] font-bold tracking-[0.2em] text-gold-300 uppercase">
          {areaLabel}
        </p>
      </div>

      <nav
        aria-label={`${areaLabel} navigation`}
        className="nice-scroll flex-1 overflow-y-auto px-3 py-4"
      >
        <ul className="space-y-1">
          {items.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-gold-500 text-navy-950 shadow-sm"
                      : "text-navy-200 hover:bg-navy-800 hover:text-white"
                  )}
                >
                  <item.icon className="size-4.5 shrink-0" aria-hidden />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 border-t border-navy-800/80 pt-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-navy-300 transition-colors hover:bg-navy-800 hover:text-white"
          >
            <ArrowLeft className="size-4.5" aria-hidden />
            Back to Website
          </Link>
        </div>
      </nav>

      <div className="border-t border-navy-800/80 px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gold-500 text-sm font-bold text-navy-950">
            {identity.name
              .split(" ")
              .map((w) => w[0])
              .slice(0, 2)
              .join("")}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {identity.name}
            </p>
            <p className="truncate text-xs text-navy-300">{identity.role}</p>
          </div>
        </div>
        {identity.badge && (
          <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="size-3.5" aria-hidden />
            {identity.badge}
          </p>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="mt-4 flex w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-navy-300 transition-colors hover:bg-navy-800 hover:text-white"
        >
          <LogOut className="size-4.5 shrink-0" aria-hidden />
          Logout
        </button>
      </div>
    </div>
  );
}
