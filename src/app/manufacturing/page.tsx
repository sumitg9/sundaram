import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Factory,
  FlaskConical,
  PackageCheck,
  Sparkles,
} from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import {
  getHomepageSections,
  getManufacturingCapabilities,
} from "@/lib/data/public-queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Manufacturing & Quality Assurance — Direct Agarbatti Manufacturer",
  description:
    "Explore Sundaram's in-house incense stick manufacturing process—from botanical raw material selection and aroma blending to curing, quality checks, and wholesale packaging.",
  alternates: { canonical: "/manufacturing" },
};

export default async function ManufacturingPage() {
  const [sections, capabilities] = await Promise.all([
    getHomepageSections(),
    getManufacturingCapabilities(),
  ]);
  const mfg = sections.manufacturing_intro;

  return (
    <PublicShell>
      {/* 1. Manufacturing Overview */}
      <section className="bg-plum-deep text-ivory-light border-b border-gold/25">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
              {mfg.eyebrow || "In-House Manufacturing"}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight">
              {mfg.title}
            </h1>
            <p className="text-base text-ivory/90 leading-relaxed">
              {mfg.subtitle}
            </p>
            {mfg.body && (
              <p className="text-sm text-ivory/75 leading-relaxed">
                {mfg.body}
              </p>
            )}
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/wholesale#wholesale-form"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-terracotta px-6 py-2.5 text-sm font-semibold text-white hover:bg-terracotta/90"
              >
                Partner With the Manufacturer
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/api/catalogue/pdf"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/40 px-6 py-2.5 text-sm font-semibold text-gold-light hover:bg-white/10"
              >
                Download Catalogue PDF
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-16/10 overflow-hidden rounded-3xl border border-gold/30 shadow-2xl">
              <Image
                src={mfg.image_url || "/images/manufacturing-craft.jpg"}
                alt="Sundaram incense manufacturing craftsmanship"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2 & 3. Raw Materials + Incense Making Process Timeline (DB Managed) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-jade">
            Editable Process Timeline
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-plum-deep">
            From Botanical Inputs to Master Cartons
          </h2>
          <p className="text-sm text-muted">
            Every manufacturing stage below is managed through the Sundaram
            Admin CMS so specifications remain current and verified.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {capabilities.map((cap, idx) => (
            <article
              key={cap.id}
              className="overflow-hidden rounded-2xl border border-border-warm bg-ivory-card shadow-xs flex flex-col sm:flex-row"
            >
              <div className="relative sm:w-44 aspect-4/3 sm:aspect-auto shrink-0 bg-plum-deep/10">
                <Image
                  src={cap.image_url || "/images/manufacturing-craft.jpg"}
                  alt={cap.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 176px"
                  className="object-cover"
                />
              </div>
              <div className="p-5 flex-1 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-widest text-terracotta">
                    {cap.subtitle || `Stage 0${cap.step_number ?? idx + 1}`}
                  </span>
                  {cap.metric_value && (
                    <span className="rounded-full bg-ivory px-2.5 py-0.5 text-[11px] font-semibold text-plum border border-border-warm">
                      {cap.metric_value}
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-2xl font-semibold text-plum-deep">
                  {cap.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed">
                  {cap.description}
                </p>
                {cap.metric_label && (
                  <p className="text-xs font-medium text-jade pt-1">
                    {cap.metric_label}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 4 & 5. Craftsmanship & Quality Assurance */}
      <section className="bg-ivory/75 border-y border-border-warm">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-2">
          <div className="rounded-2xl border border-border-warm bg-white p-7 space-y-4">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-plum/10 text-plum">
              <FlaskConical className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-3xl font-semibold text-plum-deep">
              Raw Materials &amp; Craftsmanship
            </h2>
            <p className="text-sm text-charcoal/85 leading-relaxed">
              Every fragrance family is built on carefully screened wood
              powders, aromatic resins, botanical oils, and uniform bamboo
              splints. Our production team balances traditional Indian aroma
              aesthetics with repeatable modern batch discipline.
            </p>
            <ul className="space-y-2 text-sm text-charcoal/90 pt-1">
              {[
                "Dedicated fragrance profiling per SKU category",
                "Consistent stick coating and even structural adhesion",
                "Controlled drying so aroma remains true on the shelf",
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

          <div className="rounded-2xl border border-border-warm bg-white p-7 space-y-4">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-jade/12 text-jade">
              <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="font-serif text-3xl font-semibold text-plum-deep">
              Quality Assurance Checkpoints
            </h2>
            <p className="text-sm text-charcoal/85 leading-relaxed">
              Before boxes are sealed into wholesale master cartons, batches go
              through internal visual, moisture, and burn-trial checks to uphold
              consistent customer satisfaction across repeat orders.
            </p>
            <ul className="space-y-2 text-sm text-charcoal/90 pt-1">
              {[
                "Pre-blend aromatic strength & clarity check",
                "Burn continuity and ash-drop test across sample sticks",
                "Protective pouch seal & carton integrity inspection",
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
      </section>

      {/* 6, 7 & 8. Packaging, Production Capabilities & Wholesale Supply */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12 items-center">
        <div className="lg:col-span-5">
          <div className="relative aspect-4/3 overflow-hidden rounded-3xl border border-gold/30 shadow-lg">
            <Image
              src="/images/packaging-wholesale.jpg"
              alt="Sundaram retail boxes and corrugated wholesale master cartons"
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
            Packaging, Capabilities &amp; Wholesale Dispatch
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-plum-deep">
            Built for Shelf Impact &amp; Bulk Transit
          </h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            Our packaging workflow supports shelf-ready retail cartons, family
            economy packs, display trays, and corrugated wholesale master
            cartons. Verified production capacities, MOQ tiers, and custom
            packaging schedules are confirmed directly during wholesale quote
            discussions.
          </p>

          <div className="grid sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-border-warm bg-ivory-card p-4 space-y-1">
              <PackageCheck className="h-5 w-5 text-plum" aria-hidden="true" />
              <p className="font-serif text-lg font-semibold text-plum-deep">
                Retail &amp; Master Packs
              </p>
              <p className="text-xs text-muted">
                Protective moisture-locked sleeves &amp; shelf cartons.
              </p>
            </div>
            <div className="rounded-xl border border-border-warm bg-ivory-card p-4 space-y-1">
              <Factory className="h-5 w-5 text-plum" aria-hidden="true" />
              <p className="font-serif text-lg font-semibold text-plum-deep">
                Direct Supply
              </p>
              <p className="text-xs text-muted">
                Fulfilled straight from Sundaram manufacturing.
              </p>
            </div>
            <div className="rounded-xl border border-border-warm bg-ivory-card p-4 space-y-1">
              <Sparkles className="h-5 w-5 text-plum" aria-hidden="true" />
              <p className="font-serif text-lg font-semibold text-plum-deep">
                Custom Trade Lots
              </p>
              <p className="text-xs text-muted">
                Configurable assortments for corporate &amp; bulk orders.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <Link
              href="/wholesale"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-plum px-7 py-3 text-sm font-semibold text-ivory-light hover:bg-plum-deep"
            >
              Explore Wholesale &amp; Distribution
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
