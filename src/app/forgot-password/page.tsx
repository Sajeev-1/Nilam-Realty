import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { Logo } from "@/components/layout/Logo";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Reset your Nilam Realty Holdings account password.",
};

export default function ForgotPasswordPage() {
  return (
    <AuthLayout>
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8">
        <div className="hidden justify-center lg:flex">
          <Logo size="sm" href="/" />
        </div>

        <div className="mt-0 text-center lg:mt-6">
          <h2 className="font-display text-2xl font-bold tracking-tight text-navy-900">
            Reset your password
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500">
            Enter your account email and we&apos;ll send you a secure reset
            link.
          </p>
        </div>

        <div className="mt-6">
          <ForgotPasswordForm />
        </div>
      </div>
    </AuthLayout>
  );
}
