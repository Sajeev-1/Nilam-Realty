"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { DISTRICTS } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";

const contactSchema = z.object({
  fullName: z.string().min(2, "Please enter your full name"),
  phone: z.string().min(9, "Please enter a valid phone number"),
  email: z.string().email("Please enter a valid email address"),
  inquiryType: z.string(),
  district: z.string(),
  message: z.string().min(10, "Please describe how we can help"),
});

type ContactValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const [sending, setSending] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactValues>({ resolver: zodResolver(contactSchema) });

  const onSubmit = handleSubmit(async (values) => {
    setSending(true);
    const supabase = createClient();

    // General contact messages land in the inquiries pipeline without a
    // property, so the admin team sees everything in one place.
    const context = [
      `[${values.inquiryType}]`,
      values.district ? `District: ${values.district}` : null,
    ]
      .filter(Boolean)
      .join(" ");

    const { error } = await supabase.from("inquiries").insert({
      property_id: null,
      buyer_name: values.fullName,
      buyer_phone: values.phone,
      buyer_email: values.email,
      message: `${context}\n${values.message}`.trim(),
    });

    setSending(false);
    if (error) {
      if (process.env.NODE_ENV === "development") {
        console.error("Contact insert failed:", error);
      }
      toast.error("Could not send your message.", {
        description: "Please try again, or call us directly.",
      });
      return;
    }

    reset();
    toast.success("Message sent to Nilam Realty Holdings.", {
      description: "Thank you — our team will get back to you shortly.",
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full Name"
          placeholder="Your name"
          required
          autoComplete="name"
          error={errors.fullName?.message}
          {...register("fullName")}
        />
        <Input
          label="Phone"
          type="tel"
          placeholder="+94 7X XXX XXXX"
          required
          autoComplete="tel"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          required
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <Select label="Inquiry Type" {...register("inquiryType")}>
          <option>Buying a property</option>
          <option>Selling / listing a property</option>
          <option>Renting or leasing</option>
          <option>Valuation & advice</option>
          <option>Other</option>
        </Select>
      </div>
      <Select label="Interested District" {...register("district")}>
        <option value="">Any district</option>
        {DISTRICTS.map((d) => (
          <option key={d}>{d}</option>
        ))}
      </Select>
      <Textarea
        label="Message"
        placeholder="How can we help you?"
        required
        rows={5}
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
            Send Message
          </>
        )}
      </Button>
    </form>
  );
}
