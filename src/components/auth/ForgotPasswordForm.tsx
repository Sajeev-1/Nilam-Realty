"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Loader2, MailCheck, Send } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const forgotSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type ForgotValues = z.infer<typeof forgotSchema>;

/** Sends a Supabase password-recovery email linking to /reset-password. */
export function ForgotPasswordForm() {
  const [submitting, setSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    const supabase = createClient();
    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin;

    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${siteUrl}/reset-password`,
    });

    setSubmitting(false);
    if (error) {
      toast.error("Could not send the reset email.", {
        description: error.message,
      });
      return;
    }
    setSentTo(values.email);
    toast.success("Password reset email sent.");
  });

  if (sentTo) {
    return (
      <div className="space-y-5 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <MailCheck className="size-7" aria-hidden />
        </span>
        <div>
          <p className="text-base font-bold text-navy-900">Check your inbox.</p>
          <p className="mt-1.5 text-sm text-slate-500">
            If an account exists for{" "}
            <span className="font-semibold text-navy-800">{sentTo}</span>, a
            secure password reset link is on its way. The link opens the
            reset page on this site.
          </p>
        </div>
        <Button href="/login" variant="outline" className="w-full">
          <ArrowLeft aria-hidden />
          Back to Login
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Input
        label="Email Address"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        required
        error={errors.email?.message}
        {...register("email")}
      />

      <Button type="submit" disabled={submitting} className="w-full">
        {submitting ? (
          <Loader2 className="animate-spin" aria-hidden />
        ) : (
          <Send aria-hidden />
        )}
        Send Reset Link
      </Button>

      <p className="text-center text-sm text-slate-600">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-navy-700 hover:underline">
          Back to Login
        </Link>
      </p>
    </form>
  );
}
