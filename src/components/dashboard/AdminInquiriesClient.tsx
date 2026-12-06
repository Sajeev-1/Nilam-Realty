"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarClock,
  Loader2,
  MessageCircle,
  NotebookPen,
  Phone,
  PhoneCall,
  Search,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import type { InquiryStatus } from "@/types/inquiry";
import { createClient } from "@/lib/supabase/client";
import { toDbInquiryStatus } from "@/lib/db/mappers";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import {
  DataTable,
  DataTableCell,
  DataTableRow,
} from "@/components/dashboard/DataTable";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

const STATUS_OPTIONS: InquiryStatus[] = [
  "New",
  "Contacted",
  "Viewing Scheduled",
  "Negotiating",
  "Closed",
  "Lost",
];

export type AdminInquiryRow = {
  id: string;
  buyerName: string;
  buyerPhone: string;
  buyerWhatsapp: string | null;
  buyerEmail: string | null;
  message: string | null;
  statusLabel: InquiryStatus;
  adminNotes: string | null;
  preferredViewingDate: string | null;
  createdAt: string;
  propertyTitle: string;
  propertyPriceLabel: string | null;
  propertyCity: string | null;
  propertyDistrict: string | null;
};

export function AdminInquiriesClient({ rows: allRows }: { rows: AdminInquiryRow[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<AdminInquiryRow | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const rows = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return allRows.filter((i) => {
      if (statusFilter && i.statusLabel !== statusFilter) return false;
      if (!kw) return true;
      return [i.buyerName, i.buyerPhone, i.message ?? "", i.propertyTitle]
        .join(" ")
        .toLowerCase()
        .includes(kw);
    });
  }, [allRows, search, statusFilter]);

  const setStatus = async (inq: AdminInquiryRow, status: InquiryStatus) => {
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase
      .from("inquiries")
      .update({ status: toDbInquiryStatus(status) })
      .eq("id", inq.id);
    setBusy(false);
    if (error) {
      toast.error("Could not update the inquiry.", { description: error.message });
      return;
    }
    toast.success(`Inquiry from ${inq.buyerName} marked as ${status}.`);
    router.refresh();
  };

  const addNote = async (inq: AdminInquiryRow) => {
    const text = note.trim();
    if (!text) return;
    setBusy(true);
    const supabase = createClient();
    const stamp = new Date().toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
    const nextNotes = inq.adminNotes
      ? `${inq.adminNotes}\n[${stamp}] ${text}`
      : `[${stamp}] ${text}`;
    const { error } = await supabase
      .from("inquiries")
      .update({ admin_notes: nextNotes })
      .eq("id", inq.id);
    setBusy(false);
    if (error) {
      toast.error("Could not save the note.");
      return;
    }
    setNote("");
    setSelected({ ...inq, adminNotes: nextNotes });
    toast.success("Note added to timeline.");
    router.refresh();
  };

  const notesOf = (inq: AdminInquiryRow) =>
    (inq.adminNotes ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-gold-700">Admin Console</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-navy-900 md:text-3xl">
          Inquiries &amp; Leads
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Every buyer inquiry across the platform — assign, follow up, and close.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <Input
            aria-label="Search inquiries"
            placeholder="Search by buyer, phone, property…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="sm:w-56"
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Select>
      </div>

      <DataTable
        headers={["Buyer", "Property", "Message", "Status", "Date", "Actions"]}
      >
        {rows.map((inq) => (
          <DataTableRow key={inq.id}>
            <DataTableCell>
              <button
                type="button"
                onClick={() => setSelected(inq)}
                className="cursor-pointer text-left"
              >
                <p className="text-sm font-semibold text-navy-900 hover:underline">
                  {inq.buyerName}
                </p>
                <p className="text-xs text-slate-500 tabular-nums">{inq.buyerPhone}</p>
              </button>
            </DataTableCell>
            <DataTableCell>
              <p className="max-w-48 truncate text-sm text-slate-700">
                {inq.propertyTitle}
              </p>
              <p className="text-xs text-slate-400">{inq.propertyDistrict ?? ""}</p>
            </DataTableCell>
            <DataTableCell>
              <p className="max-w-60 truncate text-sm text-slate-500">
                {inq.message ?? "—"}
              </p>
            </DataTableCell>
            <DataTableCell>
              <StatusBadge status={inq.statusLabel} />
            </DataTableCell>
            <DataTableCell>
              <span className="text-sm text-slate-500">{formatDate(inq.createdAt)}</span>
            </DataTableCell>
            <DataTableCell>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  href={`tel:${inq.buyerPhone.replace(/\s/g, "")}`}
                  aria-label={`Call ${inq.buyerName}`}
                >
                  <Phone aria-hidden />
                </Button>
                {inq.buyerWhatsapp && (
                  <Button
                    variant="ghost"
                    size="sm"
                    href={`https://wa.me/${inq.buyerWhatsapp.replace(/[^\d]/g, "")}`}
                    external
                    aria-label={`WhatsApp ${inq.buyerName}`}
                  >
                    <MessageCircle aria-hidden />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  onClick={() => setStatus(inq, "Contacted")}
                >
                  Mark Contacted
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  aria-label="Mark viewing scheduled"
                  onClick={() => setStatus(inq, "Viewing Scheduled")}
                >
                  <CalendarClock aria-hidden />
                </Button>
              </div>
            </DataTableCell>
          </DataTableRow>
        ))}
      </DataTable>
      {rows.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500">
          No inquiries match your search.
        </p>
      )}

      {/* Inquiry detail drawer */}
      <Drawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title="Inquiry Details"
      >
        {selected && (
          <div className="space-y-6">
            <section
              aria-label="Buyer information"
              className="rounded-2xl border border-slate-200 bg-sand-50/70 p-5"
            >
              <p className="flex items-center gap-2 text-xs font-bold tracking-wide text-slate-400 uppercase">
                <UserRound className="size-3.5" aria-hidden />
                Buyer Information
              </p>
              <p className="mt-2.5 text-base font-bold text-navy-900">
                {selected.buyerName}
              </p>
              <div className="mt-2 space-y-1.5 text-sm text-slate-600">
                <p className="tabular-nums">Phone: {selected.buyerPhone}</p>
                {selected.buyerWhatsapp && (
                  <p className="tabular-nums">WhatsApp: {selected.buyerWhatsapp}</p>
                )}
                {selected.buyerEmail && <p>Email: {selected.buyerEmail}</p>}
                {selected.preferredViewingDate && (
                  <p>
                    Preferred viewing: {formatDate(selected.preferredViewingDate)}
                  </p>
                )}
                <p>Received: {formatDate(selected.createdAt)}</p>
              </div>
              <div className="mt-3">
                <StatusBadge status={selected.statusLabel} />
              </div>
            </section>

            <section aria-label="Interested property">
              <p className="mb-2 text-xs font-bold tracking-wide text-slate-400 uppercase">
                Interested Property
              </p>
              <div className="rounded-xl border border-slate-200 px-4 py-3">
                <p className="text-sm font-semibold text-navy-900">
                  {selected.propertyTitle}
                </p>
                {selected.propertyCity && (
                  <p className="mt-0.5 text-xs text-slate-500">
                    {selected.propertyPriceLabel} · {selected.propertyCity},{" "}
                    {selected.propertyDistrict}
                  </p>
                )}
              </div>
            </section>

            {selected.message && (
              <section aria-label="Message">
                <p className="mb-2 text-xs font-bold tracking-wide text-slate-400 uppercase">
                  Message
                </p>
                <p className="rounded-xl bg-navy-50 px-4 py-3 text-sm leading-relaxed whitespace-pre-line text-slate-700">
                  “{selected.message}”
                </p>
              </section>
            )}

            <section aria-label="Notes timeline">
              <p className="mb-2.5 text-xs font-bold tracking-wide text-slate-400 uppercase">
                Notes Timeline
              </p>
              {notesOf(selected).length === 0 ? (
                <p className="text-sm text-slate-500">No notes yet.</p>
              ) : (
                <ol className="space-y-3 border-l-2 border-slate-100 pl-4">
                  {notesOf(selected).map((n, i) => (
                    <li key={i} className="relative">
                      <span
                        className="absolute top-1.5 -left-[21px] size-2.5 rounded-full bg-gold-500"
                        aria-hidden
                      />
                      <p className="text-sm text-slate-700">{n}</p>
                    </li>
                  ))}
                </ol>
              )}
              <Textarea
                aria-label="Add note"
                placeholder="Add an internal note…"
                rows={2}
                className="mt-3"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                disabled={busy || !note.trim()}
                onClick={() => addNote(selected)}
              >
                {busy ? (
                  <Loader2 className="animate-spin" aria-hidden />
                ) : (
                  <NotebookPen aria-hidden />
                )}
                Add Note
              </Button>
            </section>

            <section aria-label="Next action">
              <p className="mb-2 text-xs font-bold tracking-wide text-slate-400 uppercase">
                Next Action
              </p>
              <Select
                aria-label="Update inquiry status"
                value={selected.statusLabel}
                onChange={(e) => {
                  const status = e.target.value as InquiryStatus;
                  setSelected({ ...selected, statusLabel: status });
                  setStatus(selected, status);
                }}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </Select>
            </section>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <Button
                href={`tel:${selected.buyerPhone.replace(/\s/g, "")}`}
                variant="primary"
              >
                <PhoneCall aria-hidden />
                Call Buyer
              </Button>
              {selected.buyerWhatsapp && (
                <Button
                  href={`https://wa.me/${selected.buyerWhatsapp.replace(/[^\d]/g, "")}`}
                  external
                  variant="whatsapp"
                >
                  <MessageCircle aria-hidden />
                  WhatsApp
                </Button>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
