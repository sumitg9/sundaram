import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Factory,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
  Quote,
} from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedProductsSection } from "@/components/catalog/FeaturedProductsSection";
import {
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion/MotionPrimitives";
import {
  getApprovedTestimonials,
  getHomepageSections,
  getManufacturingCapabilities,
  getPublicSiteSettings,
  getPublishedCategories,
  getPublishedProducts,
} from "@/lib/data/public-queries";

export const revalidate = 60;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const [
    sections,
    categories,
    { items: products },
    capabilities,
    testimonials,
    siteSettings,
  ] = await Promise.all([
    getHomepageSections(),
    getPublishedCategories(),
    getPublishedProducts({ pageSize: 24 }),
    getManufacturingCapabilities(),
    getApprovedTestimonials(),
    getPublicSiteSettings(),
  ]);

  const heroSection = sections.hero;
  const mfgIntro = sections.manufacturing_intro;
  const partnerCta = sections.partnership_cta;

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://sundaram-incense.example";

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteSettings.contact.brand_name,
    slogan: siteSettings.contact.tagline,
    url: siteUrl,
    logo: `${siteUrl}/brand/logo.png`,
    description: siteSettings.seo.site_description,
  };

  const strengthCards = [
    {
      icon: Factory,
      title: "Direct Manufacturer Supply",
      description:
        "Produced under Sundaram supervision—connecting retailers and distributors straight to the source.",
    },
    {
      icon: Sparkles,
      title: "Four Fragrance Families",
      description:
        "Balanced portfolio spanning Meditative & Sacred, Floral Essence, Calming & Wellness, and Exotic Woody.",
    },
    {
      icon: ShieldCheck,
      title: "Batch-Consistent Aroma",
      description:
        "Measured fragrance formulation and controlled curing for dependable burn quality across repeat orders.",
    },
    {
      icon: PackageCheck,
      title: "Retail & Wholesale Packaging",
      description:
        "Moisture-locked inner sleeves, shelf-ready retail cartons, and sturdy bulk master boxes.",
    },
    {
      icon: Truck,
      title: "Scalable Trade Fulfillment",
      description:
        "Flexible supply planning supporting local retail shelves, regional distributors, and corporate gifting.",
    },
  ];

  const partnerAudiences = [
    "Retail Shop Owners",
    "Regional Distributors",
    "Wholesale Traders",
    "Supermarkets & Modern Trade",
    "Religious & Temple Stores",
    "Bulk & Corporate Gifting Buyers",
  ];

  return (
    <PublicShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
      />

      {/* 1. Hero Section */}
      <HeroSection section={heroSection} />

      {/* 2. Four Fragrance Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
        <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-jade">
              Fragrance Families
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-plum-deep mt-2">
              Explore Our Collections
            </h2>
          </div>
          <p className="text-sm sm:text-base text-muted max-w-md">
            Organized across four signature aromatic families crafted for daily
            devotion, mindful interiors, and retail shelf appeal.
          </p>
        </ScrollReveal>

        <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <StaggerItem key={cat.id}>
              <article className="group h-full flex flex-col overflow-hidden rounded-2xl border border-border-warm bg-ivory-card shadow-xs transition duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-xl">
                <div className="relative aspect-4/3 overflow-hidden bg-plum-deep/10">
                  <Image
                    src={cat.image_url || "/images/cat-meditative.jpg"}
                    alt={`${cat.name} incense fragrance family`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-plum-deep/75 via-transparent to-transparent"
                  />
                  {cat.tagline && (
                    <span className="absolute bottom-3 left-4 right-4 text-xs font-medium text-gold-light">
                      {cat.tagline}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-serif text-2xl font-semibold text-plum-deep">
                      {cat.name}
                    </h3>
                    <p className="text-sm text-muted leading-relaxed">
                      {cat.description}
                    </p>
                    {cat.subcategories && cat.subcategories.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {cat.subcategories.map((sub) => (
                          <span
                            key={sub.id}
                            className="rounded-full bg-ivory px-2.5 py-0.5 text-[11px] font-medium text-plum border border-border-warm"
                          >
                            {sub.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <Link
                    href={`/categories/${cat.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-terracotta hover:text-plum-deep transition-colors pt-2 border-t border-border-warm"
                  >
                    Explore Collection
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* 3. Featured Products */}
      <section className="bg-ivory/75 border-y border-border-warm">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
          <FeaturedProductsSection products={products} />
        </div>
      </section>

      {/* 4. Manufacturing Introduction */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 items-center">
          <ScrollReveal className="lg:col-span-6">
            <div className="relative aspect-16/10 overflow-hidden rounded-3xl border border-gold/30 shadow-xl">
              <Image
                src={mfgIntro.image_url || "/images/manufacturing-craft.jpg"}
                alt="Artisanal incense stick craftsmanship and botanical ingredient blending at Sundaram"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </ScrollReveal>

          <ScrollReveal delay={0.1} className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-jade">
              {mfgIntro.eyebrow || "In-House Manufacturing"}
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-plum-deep leading-tight">
              {mfgIntro.title}
            </h2>
            <p className="text-base sm:text-lg text-charcoal/90 leading-relaxed">
              {mfgIntro.subtitle}
            </p>
            {mfgIntro.body && (
              <p className="text-sm text-muted leading-relaxed">
                {mfgIntro.body}
              </p>
            )}

            <div className="grid sm:grid-cols-2 gap-3 pt-2">
              {capabilities.slice(0, 4).map((cap) => (
                <div
                  key={cap.id}
                  className="rounded-xl border border-border-warm bg-ivory-card p-3.5"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-terracotta">
                    {cap.subtitle || `Step ${cap.step_number ?? ""}`}
                  </p>
                  <p className="font-serif text-lg font-semibold text-plum-deep">
                    {cap.title}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href={mfgIntro.cta_primary_href || "/manufacturing"}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-plum px-6 py-2.5 text-sm font-semibold text-ivory-light transition hover:bg-plum-deep"
              >
                {mfgIntro.cta_primary_label || "Explore Our Manufacturing"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/api/catalogue/pdf"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-plum/30 px-6 py-2.5 text-sm font-semibold text-plum hover:bg-ivory"
              >
                Download Catalogue PDF
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 5. Why Choose Us */}
      <section className="bg-ivory/75 border-y border-border-warm">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
          <ScrollReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
                Built for Retail &amp; Trade Trust
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-plum-deep mt-2">
                Why Partner With Sundaram
              </h2>
            </div>
            <Link
              href="/why-choose-us"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-plum hover:text-terracotta"
            >
              Read Full Capabilities
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </ScrollReveal>

          <StaggerContainer className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {strengthCards.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.title}>
                  <div className="h-full rounded-2xl border border-border-warm bg-ivory-card p-5 space-y-3">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-plum/8 text-plum">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-plum-deep">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </div>
      </section>

      {/* 6. Business Partnership Section */}
      <section className="bg-plum-deep text-ivory-light">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <ScrollReveal className="lg:col-span-7 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
                {partnerCta.eyebrow || "Wholesale & Distribution"}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight">
                {partnerCta.title}
              </h2>
              <p className="text-base sm:text-lg text-ivory/85 max-w-2xl leading-relaxed">
                {partnerCta.subtitle}
              </p>
              <ul className="grid sm:grid-cols-2 gap-2.5 pt-2">
                {partnerAudiences.map((aud) => (
                  <li
                    key={aud}
                    className="flex items-center gap-2 text-sm text-ivory/90"
                  >
                    <CheckCircle2
                      className="h-4 w-4 text-gold shrink-0"
                      aria-hidden="true"
                    />
                    <span>{aud}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-3.5 pt-3">
                <Link
                  href={partnerCta.cta_primary_href || "/wholesale"}
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-terracotta px-7 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-terracotta/90"
                >
                  {partnerCta.cta_primary_label ||
                    "Explore Business Opportunities"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/wholesale#wholesale-form"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full border border-gold/45 px-6 py-3 text-sm font-semibold text-gold-light transition hover:bg-white/10"
                >
                  Submit Wholesale Enquiry
                </Link>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.1} className="lg:col-span-5">
              <div className="relative aspect-4/3 overflow-hidden rounded-3xl border border-gold/30 shadow-2xl">
                <Image
                  src={partnerCta.image_url || "/images/packaging-wholesale.jpg"}
                  alt="Sundaram retail boxes and bulk wholesale master cartons"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover"
                />
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 7. Testimonials */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-22 lg:px-8">
          <ScrollReveal className="text-center max-w-2xl mx-auto mb-12 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-jade">
              Trade &amp; Retail Voices
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-plum-deep">
              Trusted Across Retail &amp; Wholesale
            </h2>
          </ScrollReveal>

          <StaggerContainer className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <StaggerItem key={t.id}>
                <figure className="h-full flex flex-col justify-between rounded-2xl border border-border-warm bg-ivory-card p-6 space-y-5">
                  <div className="space-y-3">
                    <Quote
                      className="h-6 w-6 text-gold"
                      aria-hidden="true"
                    />
                    <blockquote className="text-sm sm:text-base text-charcoal/90 leading-relaxed italic">
                      &ldquo;{t.quote}&rdquo;
                    </blockquote>
                  </div>
                  <figcaption className="border-t border-border-warm pt-4">
                    <p className="font-serif text-lg font-semibold text-plum-deep">
                      {t.author_name}
                    </p>
                    <p className="text-xs text-muted">
                      {[t.role_title, t.business_name, t.location]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                  </figcaption>
                </figure>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>
      )}
    </PublicShell>
  );
}
