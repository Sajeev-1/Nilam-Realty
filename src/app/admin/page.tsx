import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  MailQuestion,
  PlusCircle,
  TrendingUp,
} from "lucide-react";
import {
  fetchAdminDashboard,
  fetchAdminFeaturedRequests,
} from "@/lib/db/admin";
import { toInquiryStatusLabel } from "@/lib/db/mappers";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatusBadge } from "@/components/dashboard/StatusBadge";
import { ActivityFeed } from "@/components/dashboard/ActivityFeed";
import {
  BarChart,
  DistributionList,
  HorizontalBars,
} from "@/components/dashboard/ChartPlaceholder";
import {
  DataTable,
  DataTableCell,
  DataTableRow,
} from "@/components/dashboard/DataTable";
import { AdminFeaturedRequests } from "@/components/featured/AdminFeaturedRequests";

export default async function AdminDashboardPage() {
  const [dashboard, featuredRequests] = await Promise.all([
    fetchAdminDashboard(),
    fetchAdminFeaturedRequests(),
  ]);

  const monthLabel = new Date().toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-gold-700">Admin Console</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-navy-900 md:text-3xl">
            Nilam Realty Admin
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Overview for {monthLabel} — listings, owners, and buyer leads.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button href="/admin/properties" variant="outline" size="sm">
            <ClipboardCheck aria-hidden />
            Review Listings
          </Button>
          <Button href="/admin/inquiries" variant="outline" size="sm">
            <MailQuestion aria-hidden />
            View Inquiries
          </Button>
          <Button href="/admin/properties/new" variant="gold" size="sm">
            <PlusCircle aria-hidden />
            Add Internal Listing
          </Button>
        </div>
      </div>

      {/* Analytics cards */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4"
      >
        {dashboard.stats.map((s, i) => (
          <StatCard key={s.label} {...s} index={i} />
        ))}
      </section>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Inquiries by Month</CardTitle>
          </CardHeader>
          <CardContent>
            <BarChart
              data={dashboard.inquiriesByMonth.map((d) => ({
                label: d.month,
                value: d.count,
              }))}
            />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Listings by District</CardTitle>
          </CardHeader>
          <CardContent>
            {dashboard.listingsByDistrict.length === 0 ? (
              <p className="text-sm text-slate-500">No published listings yet.</p>
            ) : (
              <HorizontalBars
                data={dashboard.listingsByDistrict
                  .slice(0, 6)
                  .map((d) => ({ label: d.district, value: d.count }))}
              />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Property Type Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {dashboard.propertyTypeDistribution.length === 0 ? (
              <p className="text-sm text-slate-500">No listings yet.</p>
            ) : (
              <DistributionList
                data={dashboard.propertyTypeDistribution.map((d) => ({
                  label: d.type,
                  value: d.percentage,
                }))}
              />
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent inquiries */}
      <section aria-label="Recent inquiries">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-navy-900">Recent Inquiries</h2>
          <Link
            href="/admin/inquiries"
            className="inline-flex items-center gap-1 text-xs font-semibold text-navy-600 hover:underline"
          >
            All inquiries <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
        {dashboard.recentInquiries.length === 0 ? (
          <p className="rounded-2xl border border-slate-200/80 bg-white px-5 py-6 text-sm text-slate-500 shadow-card">
            No inquiries yet.
          </p>
        ) : (
          <DataTable headers={["Buyer", "Property", "Message", "Status", "Date"]}>
            {dashboard.recentInquiries.map((inq) => (
              <DataTableRow key={inq.id}>
                <DataTableCell>
                  <p className="text-sm font-semibold text-navy-900">{inq.buyer_name}</p>
                  <p className="text-xs text-slate-500">{inq.buyer_phone}</p>
                </DataTableCell>
                <DataTableCell>
                  <p className="max-w-48 truncate text-sm text-slate-700">
                    {inq.propertyTitle}
                  </p>
                </DataTableCell>
                <DataTableCell>
                  <p className="max-w-64 truncate text-sm text-slate-500">
                    {inq.message ?? "—"}
                  </p>
                </DataTableCell>
                <DataTableCell>
                  <StatusBadge status={toInquiryStatusLabel(inq.status)} />
                </DataTableCell>
                <DataTableCell>
                  <span className="text-sm text-slate-500">
                    {formatDate(inq.created_at)}
                  </span>
                </DataTableCell>
              </DataTableRow>
            ))}
          </DataTable>
        )}
      </section>

      {/* Featured listing requests */}
      <AdminFeaturedRequests requests={featuredRequests} />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Pending approvals */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Pending Approvals</CardTitle>
            <Link
              href="/admin/properties"
              className="text-xs font-semibold text-navy-600 hover:underline"
            >
              Manage
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {dashboard.pendingApprovals.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-amber-100 bg-amber-50/50 px-4 py-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-navy-900">
                    {p.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {p.ownerName} · {p.priceLabel} · Submitted{" "}
                    {formatDate(p.createdAt)}
                  </p>
                </div>
                <StatusBadge
                  status={p.status === "pending_review" ? "Pending Review" : "Draft"}
                />
              </div>
            ))}
            {dashboard.pendingApprovals.length === 0 && (
              <p className="text-sm text-slate-500">Nothing waiting for review. 🎉</p>
            )}
          </CardContent>
        </Card>

        {/* Top districts */}
        <Card>
          <CardHeader className="flex items-center gap-2">
            <TrendingUp className="size-4.5 text-gold-600" aria-hidden />
            <CardTitle>Top Performing Districts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {dashboard.topDistricts.length === 0 ? (
              <p className="text-sm text-slate-500">No leads recorded yet.</p>
            ) : (
              dashboard.topDistricts.map((d, i) => (
                <div
                  key={d.district}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <span className="flex items-center gap-3">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-navy-50 text-xs font-bold text-navy-700">
                      {i + 1}
                    </span>
                    <span className="font-medium text-slate-700">{d.district}</span>
                  </span>
                  <span className="text-right">
                    <span className="font-bold text-navy-900 tabular-nums">
                      {d.leads}
                    </span>
                    <span className="ml-2 text-xs font-semibold text-slate-500">
                      leads
                    </span>
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Owner activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Owner Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {dashboard.ownerActivity.length === 0 ? (
            <p className="text-sm text-slate-500">No owner activity yet.</p>
          ) : (
            <ActivityFeed items={dashboard.ownerActivity} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
