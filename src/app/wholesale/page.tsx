import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileDown,
  Package,
  Store,
  Truck,
} from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { WholesaleEnquiryForm } from "@/components/forms/WholesaleEnquiryForm";
import {
  getHomepageSections,
  getPublishedCategories,
  getPublishedProducts,
} from "@/lib/data/public-queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Wholesale & Distributor Portal — Bulk Agarbatti Supply",
  description:
    "Partner directly with Sundaram for wholesale incense sticks, regional distributorships, supermarket supply, and corporate gifting. Submit a B2B trade enquiry.",
  alternates: { canonical: "/wholesale" },
};

const TARGET_PARTNERS = [
  "Retail Shop Owners",
  "Wholesale Traders",
  "Regional Distributors",
  "Supermarkets & Modern Trade",
  "Religious Product Stores",
  "Regional Resellers",
  "Bulk & Corporate Buyers",
];

const FAQS = [
  {
    q: "Who can apply for a Sundaram wholesale or distribution partnership?",
    a: "We partner with retail shop owners, regional distributors, wholesale traders, supermarkets, religious stores, and bulk or corporate gifting buyers.",
  },
  {
    q: "How are Minimum Order Quantities (MOQ) and pricing shared?",
    a: "MOQs, master carton configurations, and trade pricing tiers depend on the product range and order volume. Submit the wholesale enquiry form below to receive a customized quotation.",
  },
  {
    q: "Can we request assorted fragrances across categories?",
    a: "Yes. You can select multiple fragrance categories in your enquiry and specify your preferred assortment in the notes field.",
  },
  {
    q: "Is custom or corporate gifting packaging supported?",
    a: "Select SKUs support custom trade or gifting packaging depending on batch volume. Our trade desk will confirm feasibility during quotation.",
  },
];

export default async function WholesalePage() {
  const [sections, categories, { items: sampleProducts }] = await Promise.all([
    getHomepageSections(),
    getPublishedCategories(),
    getPublishedProducts({ featuredOnly: true, pageSize: 4 }),
  ]);

  const partner = sections.partnership_cta;

  return (
    <PublicShell>
      {/* 1. Business Partnership Introduction */}
      <section className="bg-plum-deep text-ivory-light border-b border-gold/25">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
              B2B Wholesale &amp; Distribution Portal
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight">
              {partner.title}
            </h1>
            <p className="text-base sm:text-lg text-ivory/90 leading-relaxed max-w-2xl">
              {partner.subtitle}
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {TARGET_PARTNERS.map((t) => (
                <span
                  key={t}
                  className="rounded-full border border-gold/30 bg-white/8 px-3.5 py-1 text-xs font-medium text-ivory-light"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#wholesale-form"
                className="inline-flex min-h-12 items-center gap-2 rounded-full bg-terracotta px-7 py-3 text-sm font-semibold text-white shadow-lg hover:bg-terracotta/90"
              >
                <Building2 className="h-4 w-4" aria-hidden="true" />
                Request Wholesale Quote
              </a>
              <Link
                href="/api/catalogue/pdf"
                className="inline-flex min-h-12 items-center gap-2 rounded-full border border-gold/45 px-6 py-3 text-sm font-semibold text-gold-light hover:bg-white/10"
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                Download PDF Catalogue
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative aspect-4/3 overflow-hidden rounded-3xl border border-gold/30 shadow-2xl">
              <Image
                src={partner.image_url || "/images/packaging-wholesale.jpg"}
                alt="Sundaram wholesale incense packaging and master cartons"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2, 4, 5, 6. Partnership Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-16">
        <div className="grid gap-6 md:grid-cols-3">
          <article className="rounded-2xl border border-border-warm bg-ivory-card p-6 space-y-3">
            <Package className="h-6 w-6 text-plum" aria-hidden="true" />
            <h2 className="font-serif text-2xl font-semibold text-plum-deep">
              Wholesale Packaging
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Every SKU ships in protective aroma-locked inner sleeves, shelf-ready
              retail cartons, and transit-tested master shipping cases.
            </p>
          </article>

          <article className="rounded-2xl border border-border-warm bg-ivory-card p-6 space-y-3">
            <Truck className="h-6 w-6 text-plum" aria-hidden="true" />
            <h2 className="font-serif text-2xl font-semibold text-plum-deep">
              Distribution Opportunities
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Regional distributors and wholesale stockists benefit from direct
              manufacturer coordination, steady repeat batches, and catalogue
              assortment support.
            </p>
          </article>

          <article className="rounded-2xl border border-border-warm bg-ivory-card p-6 space-y-3">
            <Store className="h-6 w-6 text-plum" aria-hidden="true" />
            <h2 className="font-serif text-2xl font-semibold text-plum-deep">
              Retailer Partnership
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Designed for supermarkets, pooja samagri shops, and lifestyle stores
              looking for high-appeal packaging and reliable customer repeat
              demand.
            </p>
          </article>
        </div>

        {/* 3. Product Catalogue Snapshot */}
        <div className="rounded-3xl border border-border-warm bg-ivory/75 p-7 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-jade">
                Wholesale Product Range
              </p>
              <h2 className="font-serif text-3xl font-semibold text-plum-deep mt-1">
                Core Collections Available for Trade
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum hover:text-terracotta"
            >
              Browse Full Catalogue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {sampleProducts.map((p) => (
              <Link
                key={p.id}
                href={`/products/${p.slug}`}
                className="rounded-xl border border-border-warm bg-white p-4 hover:border-gold transition space-y-1.5"
              >
                <span className="text-[11px] font-mono text-muted">{p.sku}</span>
                <p className="font-serif text-xl font-semibold text-plum-deep">
                  {p.name}
                </p>
                <p className="text-xs text-jade font-medium">
                  {p.category?.name || p.fragrance_family}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* 8. Wholesale Enquiry Form */}
        <div
          id="wholesale-form"
          className="grid gap-10 lg:grid-cols-12 items-start scroll-mt-24"
        >
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
              Trade Application
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-plum-deep">
              Submit a Wholesale &amp; Distributor Enquiry
            </h2>
            <p className="text-sm text-muted leading-relaxed">
              Share your business profile, target territory, and interested
              fragrance categories. Our trade desk logs every enquiry securely
              and responds with relevant catalogue and supply terms.
            </p>
            <ul className="space-y-2.5 text-sm text-charcoal/90">
              {[
                "Direct manufacturer trade terms",
                "Assorted category trial or bulk carton options",
                "Downloadable PDF product catalogue for internal review",
              ].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="h-4 w-4 text-jade mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <WholesaleEnquiryForm categories={categories} />
          </div>
        </div>

        {/* 7. Frequently Asked Questions */}
        <div className="border-t border-border-warm pt-14 space-y-6">
          <h2 className="font-serif text-3xl font-semibold text-plum-deep">
            Wholesale Frequently Asked Questions
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-border-warm bg-ivory-card p-6 space-y-2"
              >
                <h3 className="font-serif text-xl font-semibold text-plum-deep">
                  {item.q}
                </h3>
                <p className="text-sm text-muted leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
