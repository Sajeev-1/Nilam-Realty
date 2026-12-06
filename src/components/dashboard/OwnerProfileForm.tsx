"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Lock, Save, UserRound } from "lucide-react";
import { toast } from "sonner";
import { DISTRICTS } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { toDbOwnerType, toOwnerTypeLabel } from "@/lib/db/mappers";
import { profileSchema, type ProfileInput } from "@/lib/validations/profile";
import type { ProfileRow } from "@/types/supabase";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

/** Editable owner contact details card, saved to the profiles table. */
export function OwnerProfileForm({ profile }: { profile: ProfileRow }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      fullName: profile.full_name,
      phone: profile.phone ?? "",
      whatsapp: profile.whatsapp ?? "",
      ownerType: toOwnerTypeLabel(profile.owner_type),
      district: profile.district ?? "",
      city: profile.city ?? "",
      address: profile.address ?? "",
      publicContactHidden: profile.public_contact_hidden ?? true,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSaving(true);
    const supabase = createClient();

    // Role and verification_status are intentionally never sent — RLS
    // rejects any attempt to change them from the client.
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: values.fullName,
        phone: values.phone || null,
        whatsapp: values.whatsapp || null,
        owner_type: toDbOwnerType(values.ownerType),
        district: values.district || null,
        city: values.city || null,
        address: values.address || null,
        public_contact_hidden: values.publicContactHidden,
      })
      .eq("id", profile.id);

    setSaving(false);
    if (error) {
      toast.error("Could not save your profile.", {
        description: "Please try again in a moment.",
      });
      return;
    }
    toast.success("Profile updated.");
    router.refresh();
  });

  return (
    <Card>
      <CardHeader className="flex items-center gap-2">
        <UserRound className="size-4.5 text-gold-600" aria-hidden />
        <CardTitle>Personal &amp; Contact Details</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <Input
            label="Full Name"
            autoComplete="name"
            required
            error={errors.fullName?.message}
            {...register("fullName")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Phone"
              type="tel"
              autoComplete="tel"
              error={errors.phone?.message}
              {...register("phone")}
            />
            <Input
              label="WhatsApp"
              type="tel"
              autoComplete="tel"
              error={errors.whatsapp?.message}
              {...register("whatsapp")}
            />
          </div>
          <Input
            label="Email"
            type="email"
            defaultValue={profile.email ?? ""}
            disabled
            hint="Your sign-in email — contact us to change it."
          />
          <Select label="Owner Type" {...register("ownerType")}>
            <option>Individual Owner</option>
            <option>Company</option>
            <option>Estate Owner</option>
          </Select>
          <Input
            label="Address"
            autoComplete="street-address"
            error={errors.address?.message}
            {...register("address")}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="District" defaultValue="" {...register("district")}>
              <option value="">Select district</option>
              {DISTRICTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </Select>
            <Input label="City / Town" error={errors.city?.message} {...register("city")} />
          </div>
          <p className="flex items-start gap-2 rounded-xl bg-sand-100 px-3.5 py-3 text-xs leading-relaxed text-slate-600">
            <Lock className="mt-0.5 size-3.5 shrink-0 text-gold-700" aria-hidden />
            These details are visible only to you and the Nilam Realty
            Holdings team — never to public buyers.
          </p>
          <Button type="submit" variant="gold" disabled={saving}>
            {saving ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <Save aria-hidden />
            )}
            Save Changes
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
