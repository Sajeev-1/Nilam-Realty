"use client";

import { useState } from "react";
import { CalendarClock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

/** Compact viewing scheduler used inside modals — creates a real inquiry. */
export function ScheduleViewingForm({
  propertyId,
  propertyTitle,
  onDone,
}: {
  propertyId?: string;
  propertyTitle: string;
  onDone?: () => void;
}) {
  const [sending, setSending] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const date = String(form.get("date") ?? "");
    const time = String(form.get("time") ?? "");
    if (!name || !phone) return;

    setSending(true);
    const supabase = createClient();
    const { error } = await supabase.from("inquiries").insert({
      property_id: propertyId ?? null,
      buyer_name: name,
      buyer_phone: phone,
      preferred_viewing_date: date || null,
      message: `Viewing request for "${propertyTitle}" — preferred time: ${time}.`,
    });
    setSending(false);

    if (error) {
      toast.error("Could not send the viewing request.", {
        description: "Please try again, or call us directly.",
      });
      return;
    }

    toast.success("Viewing request sent to Nilam Realty Holdings.", {
      description: `We'll confirm your visit to ${propertyTitle} shortly.`,
    });
    onDone?.();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Input name="name" label="Full Name" placeholder="Your name" required autoComplete="name" />
      <Input name="phone" label="Phone Number" type="tel" placeholder="+94 7X XXX XXXX" required autoComplete="tel" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input name="date" label="Preferred Date" type="date" required />
        <Select name="time" label="Preferred Time" defaultValue="Morning">
          <option>Morning</option>
          <option>Afternoon</option>
          <option>Evening</option>
        </Select>
      </div>
      <Button type="submit" variant="gold" disabled={sending} className="w-full">
        {sending ? (
          <>
            <Loader2 className="animate-spin" aria-hidden />
            Requesting…
          </>
        ) : (
          <>
            <CalendarClock aria-hidden />
            Request Viewing
          </>
        )}
      </Button>
    </form>
  );
}
