import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginExperience } from "@/components/auth/LoginExperience";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in or create an owner account to list and manage your property with Nilam Realty Holdings. Admin access for the internal team.",
};

export default function LoginPage() {
  return (
    <AuthLayout>
      {/* useSearchParams (for ?redirect= and ?tab=) requires a Suspense boundary */}
      <Suspense
        fallback={
          <div className="flex min-h-96 items-center justify-center rounded-3xl border border-slate-200/80 bg-white shadow-card">
            <Loader2 className="size-7 animate-spin text-navy-600" aria-hidden />
          </div>
        }
      >
        <LoginExperience />
      </Suspense>
    </AuthLayout>
  );
}
