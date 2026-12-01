import type { Metadata } from "next";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  FileDown,
  FolderTree,
  MessageSquare,
  Package,
  Plus,
  TrendingUp,
} from "lucide-react";
import { requireStaffUser, hasAnyRole } from "@/lib/auth/roles";
import { getAdminOverviewStats } from "@/lib/data/admin-queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { formatDate, formatEnquiryStatus, formatEnquiryType } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Admin Dashboard Overview",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ forbidden?: string }>;
}) {
  const staff = await requireStaffUser();
  const stats = await getAdminOverviewStats();
  const params = await searchParams;

  const canManageCatalog = hasAnyRole(staff, ["super_admin", "content_manager"]);
  const canManageSales = hasAnyRole(staff, ["super_admin", "sales_manager"]);

  const kpis = [
    { label: "Total Products", value: stats.totalProducts, icon: Package },
    { label: "Active Products", value: stats.activeProducts, icon: CheckCircle2 },
    { label: "Total Categories", value: stats.totalCategories, icon: FolderTree },
    { label: "Total Enquiries", value: stats.totalEnquiries, icon: MessageSquare },
    { label: "New Enquiries", value: stats.newEnquiries, icon: TrendingUp },
    { label: "Wholesale Enquiries", value: stats.wholesaleEnquiries, icon: Building2 },
    { label: "Distributor Enquiries", value: stats.distributorEnquiries, icon: Building2 },
    { label: "Converted Enquiries", value: stats.convertedEnquiries, icon: CheckCircle2 },
  ];

  const maxTrend = Math.max(1, ...stats.enquiryTrends.map((t) => t.count));

  return (
    <AdminShell staff={staff}>
      <div className="space-y-8">
        {params.forbidden && (
          <div
            role="alert"
            className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900"
          >
            Your current role does not have permission for that section.
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-plum-deep">
              Dashboard Overview
            </h1>
            <p className="text-sm text-muted">
              Welcome back, {staff.full_name}. Manage catalogue, wholesale leads,
              and brand content.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {canManageCatalog && (
              <Link
                href="/admin/products?new=1"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-plum px-4 py-2 text-xs font-semibold text-ivory-light hover:bg-plum-deep"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Product
              </Link>
            )}
            {canManageSales && (
              <Link
                href="/admin/enquiries"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-terracotta px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta/90"
              >
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                Review Enquiries
              </Link>
            )}
            <Link
              href="/api/catalogue/pdf"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-plum/30 bg-white px-4 py-2 text-xs font-semibold text-plum hover:bg-ivory"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              Export PDF
            </Link>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {kpis.map((k) => {
            const Icon = k.icon;
            return (
              <div
                key={k.label}
                className="rounded-2xl border border-border-warm bg-white p-5 shadow-xs flex items-start justify-between"
              >
                <div>
                  <p className="text-xs font-medium text-muted">{k.label}</p>
                  <p className="font-serif text-3xl font-semibold text-plum-deep mt-1">
                    {k.value}
                  </p>
                </div>
                <div className="rounded-xl bg-ivory p-2.5 text-plum">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Enquiry Trends & Recent Products */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-2xl border border-border-warm bg-white p-6 space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-plum-deep">
              Enquiry Volume Trend (6 Months)
            </h2>
            <div className="grid grid-cols-6 gap-3 items-end h-44 pt-4">
              {stats.enquiryTrends.map((t) => (
                <div
                  key={t.label}
                  className="flex flex-col items-center justify-end gap-2 h-full"
                >
                  <span className="text-xs font-semibold text-plum">
                    {t.count}
                  </span>
                  <div className="w-full max-w-10 rounded-t-lg bg-ivory flex-1 flex items-end overflow-hidden">
                    <div
                      className="w-full rounded-t-lg bg-plum transition-all"
                      style={{
                        height: `${Math.max(8, Math.round((t.count / maxTrend) * 100))}%`,
                      }}
                    />
                  </div>
                  <span className="text-[11px] text-muted">{t.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-border-warm bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-plum-deep">
                Recent Product Updates
              </h2>
              {canManageCatalog && (
                <Link
                  href="/admin/products"
                  className="text-xs font-semibold text-terracotta hover:underline"
                >
                  Manage All
                </Link>
              )}
            </div>
            {stats.recentProducts.length === 0 ? (
              <p className="text-xs text-muted">No products recorded yet.</p>
            ) : (
              <ul className="divide-y divide-border-warm text-sm">
                {stats.recentProducts.map((p) => (
                  <li
                    key={p.id}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-medium text-plum-deep">{p.name}</p>
                      <p className="text-xs font-mono text-muted">{p.sku}</p>
                    </div>
                    <span className="rounded-full bg-ivory px-2.5 py-0.5 text-[11px] font-semibold text-plum">
                      {p.is_published ? "Published" : "Draft"}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Recent Enquiries */}
        {canManageSales && (
          <div className="rounded-2xl border border-border-warm bg-white p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-plum-deep">
                Recent Business Enquiries
              </h2>
              <Link
                href="/admin/enquiries"
                className="text-xs font-semibold text-terracotta hover:underline"
              >
                Open CRM →
              </Link>
            </div>

            {stats.recentEnquiries.length === 0 ? (
              <p className="text-xs text-muted">
                No enquiries received yet. Enquiries from Wholesale, Contact,
                and Product forms appear here immediately.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border-warm text-xs uppercase text-muted">
                      <th scope="col" className="py-2.5 pr-4">Ref</th>
                      <th scope="col" className="py-2.5 pr-4">Contact / Business</th>
                      <th scope="col" className="py-2.5 pr-4">Type</th>
                      <th scope="col" className="py-2.5 pr-4">Status</th>
                      <th scope="col" className="py-2.5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-warm">
                    {stats.recentEnquiries.map((e) => (
                      <tr key={e.id}>
                        <td className="py-3 pr-4 font-mono text-xs text-plum">
                          {e.reference_code}
                        </td>
                        <td className="py-3 pr-4">
                          <p className="font-medium text-charcoal">
                            {e.contact_person}
                          </p>
                          {e.business_name && (
                            <p className="text-xs text-muted">
                              {e.business_name}
                            </p>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-xs">
                          {formatEnquiryType(e.enquiry_type)}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="rounded-full bg-ivory px-2.5 py-0.5 text-xs font-semibold text-plum">
                            {formatEnquiryStatus(e.status)}
                          </span>
                        </td>
                        <td className="py-3 text-xs text-muted">
                          {formatDate(e.created_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
