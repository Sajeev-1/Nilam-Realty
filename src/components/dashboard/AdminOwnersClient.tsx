"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Building2,
  Loader2,
  Mail,
  MessageSquareText,
  Phone,
  Search,
  UserRoundCheck,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Drawer } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import {
  DataTable,
  DataTableCell,
  DataTableRow,
} from "@/components/dashboard/DataTable";
import { StatusBadge } from "@/components/dashboard/StatusBadge";

export type AdminOwnerRow = {
  id: string;
  name: string;
  typeLabel: string;
  phone: string | null;
  email: string | null;
  district: string | null;
  verificationLabel: string;
  verified: boolean;
  joinedAt: string;
  lastActivity: string;
  listings: { id: string; title: string; statusLabel: string; createdAt: string }[];
};

export function AdminOwnersClient({ rows: allRows }: { rows: AdminOwnerRow[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [selected, setSelected] = useState<AdminOwnerRow | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const kw = search.trim().toLowerCase();
    return allRows.filter((o) => {
      if (typeFilter && o.typeLabel !== typeFilter) return false;
      if (!kw) return true;
      return [o.name, o.district ?? "", o.email ?? "", o.phone ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(kw);
    });
  }, [allRows, search, typeFilter]);

  const verifyOwner = async (owner: AdminOwnerRow) => {
    setBusyId(owner.id);
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ verification_status: "verified" })
      .eq("id", owner.id);
    setBusyId(null);
    if (error) {
      toast.error(`Could not verify ${owner.name}.`, { description: error.message });
      return;
    }
    toast.success(`${owner.name} marked as verified.`);
    setSelected(null);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-gold-700">Admin Console</p>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-navy-900 md:text-3xl">
          Owner Management
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Registered property owners, their verification status, and activity.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <Input
            aria-label="Search owners"
            placeholder="Search by name, email, district…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          aria-label="Filter by owner type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="sm:w-56"
        >
          <option value="">All owner types</option>
          <option>Individual Owner</option>
          <option>Company</option>
          <option>Estate Owner</option>
        </Select>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500">
          No owners match your search.
        </p>
      ) : (
        <DataTable
          headers={[
            "Owner",
            "Type",
            "Phone",
            "Email",
            "District",
            "Verification",
            "Listings",
            "Joined",
            "Actions",
          ]}
        >
          {rows.map((o) => (
            <DataTableRow key={o.id}>
              <DataTableCell>
                <button
                  type="button"
                  onClick={() => setSelected(o)}
                  className="cursor-pointer text-sm font-semibold text-navy-900 hover:text-navy-600 hover:underline"
                >
                  {o.name}
                </button>
              </DataTableCell>
              <DataTableCell>
                <Badge variant="slate">{o.typeLabel}</Badge>
              </DataTableCell>
              <DataTableCell>
                <span className="text-sm text-slate-600 tabular-nums">
                  {o.phone ?? "—"}
                </span>
              </DataTableCell>
              <DataTableCell>
                <span className="text-sm text-slate-600">{o.email ?? "—"}</span>
              </DataTableCell>
              <DataTableCell>
                <span className="text-sm text-slate-600">{o.district ?? "—"}</span>
              </DataTableCell>
              <DataTableCell>
                <StatusBadge status={o.verificationLabel} />
              </DataTableCell>
              <DataTableCell>
                <span className="text-sm font-semibold text-navy-900 tabular-nums">
                  {o.listings.length}
                </span>
              </DataTableCell>
              <DataTableCell>
                <span className="text-sm text-slate-500">{formatDate(o.joinedAt)}</span>
              </DataTableCell>
              <DataTableCell>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelected(o)}
                    aria-label={`View profile of ${o.name}`}
                  >
                    View Profile
                  </Button>
                  {!o.verified && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busyId === o.id}
                      onClick={() => verifyOwner(o)}
                    >
                      {busyId === o.id ? (
                        <Loader2 className="animate-spin" aria-hidden />
                      ) : (
                        <UserRoundCheck aria-hidden />
                      )}
                      Verify
                    </Button>
                  )}
                  {o.phone && (
                    <Button
                      variant="ghost"
                      size="sm"
                      href={`tel:${o.phone.replace(/\s/g, "")}`}
                      aria-label={`Call ${o.name}`}
                    >
                      <Phone aria-hidden />
                    </Button>
                  )}
                </div>
              </DataTableCell>
            </DataTableRow>
          ))}
        </DataTable>
      )}

      {/* Owner profile drawer */}
      <Drawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected?.name}
      >
        {selected && (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-navy-800 text-lg font-bold text-gold-400">
                {selected.name
                  .split(" ")
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-bold text-navy-900">{selected.name}</p>
                  {selected.verified && (
                    <BadgeCheck className="size-4.5 text-emerald-600" aria-hidden />
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  {selected.typeLabel} · Joined {formatDate(selected.joinedAt)}
                </p>
              </div>
            </div>

            <section
              aria-label="Owner contact"
              className="space-y-2 rounded-2xl border border-slate-200 bg-sand-50/70 p-5 text-sm"
            >
              {selected.phone && (
                <a
                  href={`tel:${selected.phone.replace(/\s/g, "")}`}
                  className="flex items-center gap-2.5 font-medium text-slate-700 hover:text-navy-700"
                >
                  <Phone className="size-4 text-navy-600" aria-hidden />
                  {selected.phone}
                </a>
              )}
              {selected.email && (
                <a
                  href={`mailto:${selected.email}`}
                  className="flex items-center gap-2.5 font-medium text-slate-700 hover:text-navy-700"
                >
                  <Mail className="size-4 text-navy-600" aria-hidden />
                  {selected.email}
                </a>
              )}
              <p className="pt-1 text-xs text-slate-400">
                Contact details visible to admin staff only.
              </p>
            </section>

            <section aria-label="Owner listings">
              <p className="mb-2.5 flex items-center gap-2 text-xs font-bold tracking-wide text-slate-400 uppercase">
                <Building2 className="size-3.5" aria-hidden />
                Listings ({selected.listings.length})
              </p>
              <div className="space-y-2">
                {selected.listings.length === 0 ? (
                  <p className="text-sm text-slate-500">No listings yet.</p>
                ) : (
                  selected.listings.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3.5 py-2.5"
                    >
                      <p className="min-w-0 truncate text-sm font-medium text-slate-700">
                        {p.title}
                      </p>
                      <StatusBadge status={p.statusLabel} />
                    </div>
                  ))
                )}
              </div>
            </section>

            <section aria-label="Activity timeline">
              <p className="mb-2.5 text-xs font-bold tracking-wide text-slate-400 uppercase">
                Activity Timeline
              </p>
              <ol className="space-y-3 border-l-2 border-slate-100 pl-4">
                {selected.listings.slice(0, 4).map((p) => (
                  <li key={p.id} className="relative">
                    <span
                      className="absolute top-1.5 -left-[21px] size-2.5 rounded-full bg-gold-500"
                      aria-hidden
                    />
                    <p className="text-sm text-slate-700">
                      Submitted &ldquo;{p.title}&rdquo;
                    </p>
                    <p className="text-xs text-slate-400">{formatDate(p.createdAt)}</p>
                  </li>
                ))}
                <li className="relative">
                  <span
                    className="absolute top-1.5 -left-[21px] size-2.5 rounded-full bg-gold-500"
                    aria-hidden
                  />
                  <p className="text-sm text-slate-700">Account created</p>
                  <p className="text-xs text-slate-400">
                    {formatDate(selected.joinedAt)}
                  </p>
                </li>
              </ol>
            </section>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {selected.email && (
                <Button variant="primary" href={`mailto:${selected.email}`}>
                  <MessageSquareText aria-hidden />
                  Contact Owner
                </Button>
              )}
              {!selected.verified && (
                <Button
                  variant="outline"
                  disabled={busyId === selected.id}
                  onClick={() => verifyOwner(selected)}
                >
                  {busyId === selected.id ? (
                    <Loader2 className="animate-spin" aria-hidden />
                  ) : (
                    <UserRoundCheck aria-hidden />
                  )}
                  Verify Owner
                </Button>
              )}
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
