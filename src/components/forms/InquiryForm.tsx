"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

const inquirySchema = z.object({
  fullName: z.string().min(2, "Please enter your full name"),
  phone: z.string().min(9, "Please enter a valid phone number"),
  whatsapp: z.string().optional(),
  viewingDate: z.string().optional(),
  message: z.string().min(10, "Tell us a little more about your inquiry"),
});

type InquiryValues = z.infer<typeof inquirySchema>;

export function InquiryForm({
  propertyId,
  propertyTitle,
}: {
  propertyId?: string;
  propertyTitle?: string;
}) {
  const [sending, setSending] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InquiryValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      message: propertyTitle
        ? `Hello, I'm interested in "${propertyTitle}". Please contact me with more details.`
        : "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSending(true);
    const supabase = createClient();

    const { error } = await supabase.from("inquiries").insert({
      property_id: propertyId ?? null,
      buyer_name: values.fullName,
      buyer_phone: values.phone,
      buyer_whatsapp: values.whatsapp || null,
      preferred_viewing_date: values.viewingDate || null,
      message: values.message,
    });

    setSending(false);
    if (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Inquiry insert failed:", error);
      }
      toast.error("Could not send your inquiry.", {
        description: "Please try again, or call us directly.",
      });
      return;
    }

    reset();
    toast.success("Inquiry sent to Nilam Realty Holdings.", {
      description: "Our team will contact you within one business day.",
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full Name"
          placeholder="e.g. Ruwan Jayasuriya"
          required
          autoComplete="name"
          error={errors.fullName?.message}
          {...register("fullName")}
        />
        <Input
          label="Phone Number"
          type="tel"
          placeholder="+94 7X XXX XXXX"
          required
          autoComplete="tel"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Input
          label="WhatsApp Number"
          type="tel"
          placeholder="+94 7X XXX XXXX"
          hint="If different from your phone number"
          error={errors.whatsapp?.message}
          {...register("whatsapp")}
        />
        <Input
          label="Preferred Viewing Date"
          type="date"
          error={errors.viewingDate?.message}
          {...register("viewingDate")}
        />
      </div>
      <Textarea
        label="Message"
        placeholder="Tell us what you're looking for…"
        required
        rows={4}
        error={errors.message?.message}
        {...register("message")}
      />
      <Button type="submit" variant="gold" size="lg" disabled={sending} className="w-full sm:w-auto">
        {sending ? (
          <>
            <Loader2 className="animate-spin" aria-hidden />
            Sending…
          </>
        ) : (
          <>
            <Send aria-hidden />
            Send Inquiry
          </>
        )}
      </Button>
      <p className="text-xs text-slate-500">
        Your inquiry goes directly to the Nilam Realty Holdings team — never to
        the property owner&apos;s personal contacts.
      </p>
    </form>
  );
}
