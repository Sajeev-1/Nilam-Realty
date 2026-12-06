import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { Logo } from "@/components/layout/Logo";

export const metadata: Metadata = {
  title: "Set New Password",
  description:
    "Choose a new password for your Nilam Realty Holdings account.",
};

export default function ResetPasswordPage() {
  return (
    <AuthLayout>
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8">
        <div className="hidden justify-center lg:flex">
          <Logo size="sm" href="/" />
        </div>

        <div className="mt-0 text-center lg:mt-6">
          <h2 className="font-display text-2xl font-bold tracking-tight text-navy-900">
            Set a new password
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500">
            Choose a strong password for your account. You&apos;ll sign in with
            it from now on.
          </p>
        </div>

        <div className="mt-6">
          <ResetPasswordForm />
        </div>
      </div>
    </AuthLayout>
  );
}
