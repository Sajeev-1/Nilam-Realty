"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Lock, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { AuthTabs, type AuthTab } from "@/components/auth/AuthTabs";
import { OwnerSignInForm } from "@/components/auth/OwnerSignInForm";
import { OwnerSignUpForm } from "@/components/auth/OwnerSignUpForm";

const copy: Record<AuthTab, { title: string; subtitle: string }> = {
  signin: {
    title: "Sign In",
    subtitle:
      "Access your property dashboard and manage your listings. Admins are redirected to the admin console automatically.",
  },
  signup: {
    title: "Create Owner Account",
    subtitle:
      "Submit your property details and let Nilam Realty Holdings review your listing.",
  },
};

const adminCopy = {
  title: "Admin Sign In",
  subtitle: "Internal access for the Nilam Realty Holdings team.",
};

function parseTab(value: string | null): AuthTab {
  return value === "signup" ? "signup" : "signin";
}

/**
 * Client card of /login: tabbed sign-in / owner sign-up. Rendered inside
 * AuthLayout by the page, behind a Suspense boundary because it reads
 * ?redirect=, ?tab= and ?mode= via useSearchParams.
 */
export function LoginExperience() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const adminMode = searchParams.get("mode") === "admin";
  const [tab, setTab] = useState<AuthTab>(() => parseTab(searchParams.get("tab")));

  const heading = adminMode ? adminCopy : copy[tab];

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8">
      <div className="hidden justify-center lg:flex">
        <Logo size="sm" href="/" />
      </div>

      <div className="mt-0 text-center lg:mt-6">
        <h2 className="font-display text-2xl font-bold tracking-tight text-navy-900">
          {heading.title}
        </h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500">
          {heading.subtitle}
        </p>
      </div>

      {!adminMode && (
        <div className="mt-6">
          <AuthTabs value={tab} onChange={setTab} />
        </div>
      )}

      <div className="mt-6">
        {(adminMode || tab === "signin") && (
          <OwnerSignInForm redirect={redirect} adminMode={adminMode} />
        )}
        {!adminMode && tab === "signup" && (
          <OwnerSignUpForm
            redirect={redirect}
            onSwitchToSignIn={() => setTab("signin")}
          />
        )}
      </div>

      <p className="mt-5 flex items-start gap-2 rounded-xl bg-sand-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-500">
        {adminMode ? (
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-gold-600" aria-hidden />
        ) : (
          <Lock className="mt-0.5 size-3.5 shrink-0 text-gold-600" aria-hidden />
        )}
        {adminMode
          ? "Admin sessions are protected by Supabase authentication and role checks."
          : "Public buyers will only see Nilam Realty Holdings contact details. Your personal contact details are protected."}
      </p>
    </div>
  );
}
