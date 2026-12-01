import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, HeartHandshake, Leaf, Shield } from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { getHomepageSections } from "@/lib/data/public-queries";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About Us — Sundaram: The Beauty of Devotion",
  description:
    "Learn about Sundaram's brand philosophy, mission, vision, values, and commitment to crafting thoughtful incense fragrances for devotion and mindful living.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const sections = await getHomepageSections();
  const about = sections.about_story;

  const pillars = [
    {
      icon: Compass,
      title: "Our Mission",
      body: "To craft dependable, serene, and authentic incense fragrances under the Sundaram name while empowering retail and wholesale partners with consistent quality and supply.",
    },
    {
      icon: SparklesIcon,
      title: "Our Vision",
      body: "To grow Sundaram as a respected household and trade name across India—celebrated equally for devotional reverence and contemporary botanical calm.",
    },
    {
      icon: Leaf,
      title: "Our Heritage",
      body: "Inspired by India's enduring sacred fragrance traditions—sandalwood, loban, mogra, rose, and botanical herbs—presented with modern cleanliness and poise.",
    },
    {
      icon: Shield,
      title: "Our Values",
      body: "Honest craftsmanship, transparent trade relationships, consistent batch standards, and deep respect for the daily rituals our fragrances accompany.",
    },
    {
      icon: HeartHandshake,
      title: "Our Commitment",
      body: "Every carton dispatched reflects direct manufacturing accountability—supporting store owners, distributors, and bulk buyers with dependable service.",
    },
    {
      icon: ArrowRight,
      title: "Our Future",
      body: "Expanding regional distribution partnerships, introducing refined botanical blends, and elevating packaging standards for modern retail shelves.",
    },
  ];

  return (
    <PublicShell>
      {/* Brand Story Header */}
      <section className="bg-plum-deep text-ivory-light border-b border-gold/25">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
              {about.eyebrow || "Our Brand Story"}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight">
              {about.title}
            </h1>
            <p className="text-base sm:text-lg text-ivory/90 leading-relaxed">
              {about.subtitle}
            </p>
            {about.body && (
              <p className="text-sm text-ivory/80 leading-relaxed">
                {about.body}
              </p>
            )}
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-16/10 overflow-hidden rounded-3xl border border-gold/30 shadow-2xl">
              <Image
                src={about.image_url || "/images/hero-incense.jpg"}
                alt="Sundaram — The beauty of devotion"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Heritage, Values, Commitment, Future */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <article
                key={p.title}
                className="rounded-2xl border border-border-warm bg-ivory-card p-6 space-y-3 shadow-xs"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-plum/8 text-plum">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="font-serif text-2xl font-semibold text-plum-deep">
                  {p.title}
                </h2>
                <p className="text-sm text-muted leading-relaxed">{p.body}</p>
              </article>
            );
          })}
        </div>

        <div className="mt-14 rounded-3xl border border-gold/35 bg-ivory p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-serif text-3xl font-semibold text-plum-deep">
              Discover Our Craft &amp; Collections
            </h2>
            <p className="text-sm text-muted">
              Explore how Sundaram formulates and packages its four fragrance
              families, or connect with our team for retail and wholesale trade.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/products"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-plum px-6 py-2.5 text-sm font-semibold text-ivory-light"
            >
              Browse Products
            </Link>
            <Link
              href="/wholesale"
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-terracotta px-6 py-2.5 text-sm font-semibold text-white"
            >
              Partner With Us
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}

function SparklesIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8L12 3z" />
      <path d="M5 18l.9 2.1L8 21l-2.1.9L5 24l-.9-2.1L2 21l2.1-.9L5 18z" />
    </svg>
  );
}
