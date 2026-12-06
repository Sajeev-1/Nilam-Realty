"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/auth/PasswordInput";

const resetSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ResetValues = z.infer<typeof resetSchema>;

/**
 * Lets a user arriving from a Supabase recovery email set a new password.
 * The recovery link signs the user into a temporary session; without one,
 * we show a friendly error instead of the form.
 */
export function ResetPasswordForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [sessionState, setSessionState] = useState<"checking" | "ready" | "missing">(
    "checking"
  );
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetValues>({ resolver: zodResolver(resetSchema) });

  useEffect(() => {
    const supabase = createClient();
    // The recovery link may still be exchanging the code when this mounts,
    // so listen for auth events as well as checking the current session.
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSessionState(session ? "ready" : "missing");
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setSessionState("ready");
    });
    return () => subscription.unsubscribe();
  }, []);

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({
      password: values.password,
    });
    setSubmitting(false);

    if (error) {
      toast.error("Could not update your password.", {
        description: error.message,
      });
      return;
    }

    setDone(true);
    toast.success("Password updated. Please sign in with your new password.");
    await supabase.auth.signOut();
    setTimeout(() => router.push("/login"), 1500);
  });

  if (sessionState === "checking") {
    return (
      <div className="flex min-h-40 items-center justify-center">
        <Loader2 className="size-6 animate-spin text-navy-600" aria-hidden />
      </div>
    );
  }

  if (sessionState === "missing") {
    return (
      <div className="space-y-5 text-center">
        <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-left text-sm font-medium text-amber-800">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
          This reset link is invalid or has expired. Please request a new one.
        </p>
        <Button href="/forgot-password" variant="outline" className="w-full">
          Request New Reset Link
        </Button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-5 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="size-7" aria-hidden />
        </span>
        <p className="text-base font-bold text-navy-900">
          Password updated — redirecting to sign in…
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <PasswordInput
        label="New Password"
        placeholder="At least 8 characters"
        autoComplete="new-password"
        required
        error={errors.password?.message}
        {...register("password")}
      />
      <PasswordInput
        label="Confirm New Password"
        placeholder="Re-enter your new password"
        autoComplete="new-password"
        required
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      <Button type="submit" disabled={submitting} className="w-full">
        {submitting ? (
          <Loader2 className="animate-spin" aria-hidden />
        ) : (
          <KeyRound aria-hidden />
        )}
        Set New Password
      </Button>
    </form>
  );
}
