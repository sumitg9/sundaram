import type { Metadata } from "next";
import Link from "next/link";
import { FileDown, ExternalLink, CheckCircle2 } from "lucide-react";
import { requireStaffUser } from "@/lib/auth/roles";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  getPublicSiteSettings,
  getPublishedCategories,
  getPublishedProducts,
} from "@/lib/data/public-queries";

export const metadata: Metadata = {
  title: "Product Catalogue PDF",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminCataloguePage() {
  const staff = await requireStaffUser();
  const [categories, { items: products }, settings] = await Promise.all([
    getPublishedCategories(),
    getPublishedProducts({ pageSize: 100 }),
    getPublicSiteSettings(),
  ]);

  return (
    <AdminShell staff={staff}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-plum-deep">
              Product Catalogue PDF
            </h1>
            <p className="text-sm text-muted">
              Dynamically compiled from published categories, products, public
              specifications, and contact settings—ready to share with retailers
              and distributors.
            </p>
          </div>
          <div className="flex gap-2.5">
            <a
              href="/api/catalogue/pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-plum px-5 py-2.5 text-sm font-semibold text-ivory-light hover:bg-plum-deep"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              Generate &amp; Download PDF
            </a>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-border-warm bg-white p-5 space-y-1">
            <p className="text-xs text-muted">Included Categories</p>
            <p className="font-serif text-3xl font-semibold text-plum-deep">
              {categories.length}
            </p>
          </div>
          <div className="rounded-2xl border border-border-warm bg-white p-5 space-y-1">
            <p className="text-xs text-muted">Included Published SKUs</p>
            <p className="font-serif text-3xl font-semibold text-plum-deep">
              {products.length}
            </p>
          </div>
          <div className="rounded-2xl border border-border-warm bg-white p-5 space-y-1">
            <p className="text-xs text-muted">Shareable Public Endpoint</p>
            <Link
              href="/api/catalogue/pdf"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-sm font-mono font-semibold text-terracotta hover:underline mt-1"
            >
              /api/catalogue/pdf
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-border-warm bg-white p-6 space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-plum-deep">
            Included Catalogue Contents &amp; Privacy Guard
          </h2>
          <ul className="grid sm:grid-cols-2 gap-3 text-sm text-charcoal/90">
            {[
              "Official Sundaram logo & brand introduction",
              "Published fragrance categories & descriptions",
              "Product photographs, names, SKUs & fragrance notes",
              "Pack sizes, burn time, stick length & public wholesale specs",
              `Business contact details (${settings.contact.email})`,
              "Strictly excludes internal costs, margins & supplier notes",
            ].map((line) => (
              <li key={line} className="flex items-start gap-2">
                <CheckCircle2
                  className="h-4 w-4 text-jade mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AdminShell>
  );
}
