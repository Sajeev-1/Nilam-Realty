"use client";

import { LogIn, UserPlus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type AuthTab = "signin" | "signup";

const tabs: { value: AuthTab; label: string; icon: LucideIcon }[] = [
  { value: "signin", label: "Sign In", icon: LogIn },
  { value: "signup", label: "Sign Up", icon: UserPlus },
];

type AuthTabsProps = {
  value: AuthTab;
  onChange: (tab: AuthTab) => void;
};

/** Segmented control switching between sign-in and owner sign-up. */
export function AuthTabs({ value, onChange }: AuthTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Authentication options"
      className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
    >
      {tabs.map((tab) => {
        const active = value === tab.value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={cn(
              "flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition-all",
              active
                ? "bg-white text-navy-800 shadow-sm"
                : "text-slate-500 hover:text-navy-700"
            )}
          >
            <tab.icon className="size-4" aria-hidden />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
