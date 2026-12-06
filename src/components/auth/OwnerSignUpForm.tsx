"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, MailCheck, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { safeRedirect } from "@/lib/auth/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/auth/PasswordInput";

const signUpSchema = z
  .object({
    fullName: z.string().min(2, "Please enter your full name"),
    contactNumber: z.string().min(9, "Please enter a valid contact number"),
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
    hideContactDetails: z.boolean(),
    agree: z.boolean().refine((v) => v, {
      message: "Please accept the listing agreement to continue",
    }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type SignUpValues = z.infer<typeof signUpSchema>;

type OwnerSignUpFormProps = {
  /** Raw ?redirect= value from the URL; sanitised before navigating. */
  redirect: string | null;
  onSwitchToSignIn: () => void;
};

export function OwnerSignUpForm({ redirect, onSwitchToSignIn }: OwnerSignUpFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { hideContactDetails: true, agree: false },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    const supabase = createClient();

    const siteUrl =
      process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin;

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        emailRedirectTo: `${siteUrl}/login`,
        data: {
          full_name: values.fullName,
          phone: values.contactNumber,
          role: "owner",
        },
      },
    });

    if (error) {
      setSubmitting(false);
      toast.error("Sign up failed.", { description: error.message });
      return;
    }

    // If email confirmation is enabled in Supabase there is no session yet.
    if (!data.session) {
      setSubmitting(false);
      setConfirmEmail(values.email);
      return;
    }

    toast.success("Owner account created. You can now submit your property.");
    router.push(safeRedirect(redirect, "/owner/properties/new"));
    router.refresh();
  });

  if (confirmEmail) {
    return (
      <div className="space-y-5 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <MailCheck className="size-7" aria-hidden />
        </span>
        <div>
          <p className="text-base font-bold text-navy-900">
            Please check your email to confirm your account.
          </p>
          <p className="mt-1.5 text-sm text-slate-500">
            We sent a confirmation link to{" "}
            <span className="font-semibold text-navy-800">{confirmEmail}</span>.
            After confirming, sign in to submit your first property.
          </p>
        </div>
        <Button onClick={onSwitchToSignIn} variant="outline" className="w-full">
          Back to Sign In
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Input
        label="Full Name"
        placeholder="Nimal Perera"
        autoComplete="name"
        required
        error={errors.fullName?.message}
        {...register("fullName")}
      />
      <Input
        label="Contact Number"
        type="tel"
        placeholder="+94 77 456 7890"
        autoComplete="tel"
        required
        error={errors.contactNumber?.message}
        {...register("contactNumber")}
      />
      <Input
        label="Email Address"
        type="email"
        placeholder="you@example.com"
        autoComplete="email"
        required
        error={errors.email?.message}
        {...register("email")}
      />
      <PasswordInput
        label="Password"
        placeholder="At least 8 characters"
        autoComplete="new-password"
        required
        error={errors.password?.message}
        {...register("password")}
      />
      <PasswordInput
        label="Confirm Password"
        placeholder="Re-enter your password"
        autoComplete="new-password"
        required
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />

      <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-600">
        <input
          type="checkbox"
          className="mt-0.5 size-4 shrink-0 accent-navy-700"
          {...register("hideContactDetails")}
        />
        Hide my personal contact details from public listings
      </label>

      <div>
        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-600">
          <input
            type="checkbox"
            className="mt-0.5 size-4 shrink-0 accent-navy-700"
            aria-invalid={errors.agree ? true : undefined}
            {...register("agree")}
          />
          I agree that Nilam Realty Holdings may review my property listings
          and manage buyer inquiries on my behalf.
        </label>
        {errors.agree && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
            {errors.agree.message}
          </p>
        )}
      </div>

      <Button type="submit" disabled={submitting} className="w-full">
        {submitting ? (
          <Loader2 className="animate-spin" aria-hidden />
        ) : (
          <UserPlus aria-hidden />
        )}
        Create Owner Account
      </Button>

      <p className="text-center text-sm text-slate-600">
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToSignIn}
          className="cursor-pointer font-semibold text-navy-700 hover:underline"
        >
          Sign in
        </button>
      </p>
    </form>
  );
}
