import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Boxes,
  Factory,
  Headphones,
  Layers,
  Package,
  ShieldCheck,
  Store,
} from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";

export const metadata: Metadata = {
  title: "Why Choose Sundaram — Manufacturing & Trade Strengths",
  description:
    "Discover why retailers, distributors, supermarkets, and bulk buyers partner with Sundaram for consistent agarbatti quality, packaging, and direct manufacturer supply.",
  alternates: { canonical: "/why-choose-us" },
};

const REASONS = [
  {
    icon: Factory,
    title: "In-House Manufacturing Control",
    detail:
      "Every stage from fragrance blending to finished retail cartons is supervised under Sundaram's own production standards.",
  },
  {
    icon: Layers,
    title: "Curated Fragrance Variety",
    detail:
      "Four cohesive fragrance families—Meditative & Sacred, Floral Essence, Calming & Wellness, and Exotic Woody—covering daily prayer and modern interiors.",
  },
  {
    icon: ShieldCheck,
    title: "Consistent Batch Quality",
    detail:
      "Measured formulation and moisture conditioning help ensure reliable ignition, steady burn duration, and repeat customer trust.",
  },
  {
    icon: Package,
    title: "Shelf-Ready & Bulk Packaging",
    detail:
      "Protective aroma-lock sleeves inside premium retail boxes, paired with transit-ready wholesale master cartons.",
  },
  {
    icon: Award,
    title: "Quality Standards",
    detail:
      "Internal inspection of raw powders, stick finish, burn trial consistency, and packaging seals before dispatch.",
  },
  {
    icon: Boxes,
    title: "Wholesale Supply Readiness",
    detail:
      "Structured to serve small retail stores, multi-city distributors, supermarkets, religious stores, and institutional bulk buyers.",
  },
  {
    icon: Store,
    title: "Retail Partnership Focus",
    detail:
      "Refined Sundaram presentation designed to stand out cleanly on crowded store counters and festival display racks.",
  },
  {
    icon: Headphones,
    title: "Responsive Trade Support",
    detail:
      "Dedicated enquiry tracking and direct manufacturer communication for samples, quotations, and repeat replenishment.",
  },
];

export default function WhyChooseUsPage() {
  return (
    <PublicShell>
      <section className="bg-plum-deep text-ivory-light border-b border-gold/25">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
            Manufacturer Advantage
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold max-w-3xl">
            Why Retailers &amp; Distributors Choose Sundaram
          </h1>
          <p className="text-sm sm:text-base text-ivory/85 max-w-2xl leading-relaxed">
            Built on dependable product consistency, refined brand presentation,
            and direct manufacturer-to-partner accountability.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-14">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {REASONS.map((r) => {
            const Icon = r.icon;
            return (
              <article
                key={r.title}
                className="rounded-2xl border border-border-warm bg-ivory-card p-6 space-y-3 shadow-xs"
              >
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-plum/8 text-plum">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="font-serif text-2xl font-semibold text-plum-deep">
                  {r.title}
                </h2>
                <p className="text-sm text-muted leading-relaxed">{r.detail}</p>
              </article>
            );
          })}
        </div>

        <div className="rounded-3xl bg-plum-deep text-ivory-light p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-serif text-3xl font-semibold">
              Ready to Stock Sundaram?
            </h2>
            <p className="text-sm text-ivory/85">
              Request our complete product catalogue or submit a wholesale
              partnership enquiry tailored to your territory.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/wholesale"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-terracotta px-6 py-2.5 text-sm font-semibold text-white"
            >
              Wholesale Portal
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/api/catalogue/pdf"
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/45 px-6 py-2.5 text-sm font-semibold text-gold-light"
            >
              Download PDF Catalogue
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
