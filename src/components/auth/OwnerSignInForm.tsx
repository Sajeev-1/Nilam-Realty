"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Loader2, LogIn, PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { safeRedirect } from "@/lib/auth/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/auth/PasswordInput";

const signInSchema = z.object({
  identifier: z.string().min(1, "Please enter your email or username"),
  password: z.string().min(1, "Please enter your password"),
  remember: z.boolean().optional(),
});

type SignInValues = z.infer<typeof signInSchema>;

type OwnerSignInFormProps = {
  /** Raw ?redirect= value from the URL; sanitised before navigating. */
  redirect: string | null;
  /** ?mode=admin shows admin-flavoured copy and enforces the admin role. */
  adminMode?: boolean;
};

/**
 * Single sign-in form for both roles. Owners sign in with their email;
 * the internal team can type the username "admin", which maps to the
 * configured admin email. The account's real role (from the profiles
 * table) decides where the user lands.
 */
export function OwnerSignInForm({ redirect, adminMode = false }: OwnerSignInFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInValues>({ resolver: zodResolver(signInSchema) });

  const signIn = async (values: SignInValues, ownerDestination: string) => {
    setAuthError(null);
    setSubmitting(true);
    const supabase = createClient();

    // The team types "admin" in the UI; authentication still happens
    // against the real Supabase Auth account behind that alias.
    const email =
      values.identifier.trim().toLowerCase() === "admin"
        ? process.env.NEXT_PUBLIC_ADMIN_LOGIN_EMAIL ?? values.identifier.trim()
        : values.identifier.trim();

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: values.password,
    });

    if (error || !data.user) {
      setSubmitting(false);
      setAuthError(
        error?.message === "Invalid login credentials"
          ? "Incorrect email or password. Please try again."
          : error?.message ?? "Sign in failed. Please try again."
      );
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, full_name")
      .eq("id", data.user.id)
      .maybeSingle();

    if (!profile) {
      await supabase.auth.signOut();
      setSubmitting(false);
      setAuthError(
        "Your account has no profile yet. Please contact Nilam Realty Holdings."
      );
      return;
    }

    if (adminMode && profile.role !== "admin") {
      await supabase.auth.signOut();
      setSubmitting(false);
      setAuthError("This account does not have admin access.");
      return;
    }

    if (profile.role === "admin") {
      toast.success("Admin access granted. Opening dashboard.");
      router.push(safeRedirect(redirect, "/admin"));
    } else {
      toast.success("Welcome back. Opening your owner dashboard.");
      router.push(ownerDestination);
    }
    router.refresh();
  };

  const onSignIn = handleSubmit((values) =>
    signIn(values, safeRedirect(redirect, "/owner"))
  );
  const onListProperty = handleSubmit((values) =>
    signIn(values, safeRedirect(redirect, "/owner/properties/new"))
  );

  return (
    <form onSubmit={onSignIn} noValidate className="space-y-4">
      <Input
        label="Email or Username"
        type="text"
        placeholder={adminMode ? "admin" : "you@example.com"}
        autoComplete="username"
        required
        error={errors.identifier?.message}
        {...register("identifier")}
      />
      <PasswordInput
        label="Password"
        placeholder="Enter your password"
        autoComplete="current-password"
        required
        error={errors.password?.message}
        {...register("password")}
      />

      <div className="flex items-center justify-between gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            className="size-4 accent-navy-700"
            {...register("remember")}
          />
          Remember me
        </label>
        <Link
          href="/forgot-password"
          className="text-sm font-semibold text-navy-700 hover:underline"
        >
          Forgot password?
        </Link>
      </div>

      {authError && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          {authError}
        </p>
      )}

      <div className="space-y-2.5 pt-1">
        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : (
            <LogIn aria-hidden />
          )}
          Sign In
        </Button>
        {!adminMode && (
          <Button
            type="button"
            variant="gold"
            disabled={submitting}
            onClick={onListProperty}
            className="w-full"
          >
            <PlusCircle aria-hidden />
            Continue to List Property
          </Button>
        )}
      </div>

      {adminMode && (
        <p className="text-center text-xs text-slate-500">
          Internal access for the Nilam Realty Holdings team.
        </p>
      )}
    </form>
  );
}
