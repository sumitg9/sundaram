"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Building2, FileDown, Sparkles } from "lucide-react";
import type { HomepageSection } from "@/types/database";

export function HeroSection({ section }: { section: HomepageSection }) {
  return (
    <section
      aria-label="Sundaram Brand Hero"
      className="relative overflow-hidden bg-plum-deep text-ivory-light"
    >
      {/* Parallax Background Image Layer */}
      <div className="absolute inset-0 overflow-hidden">
        <Image
          src={section.image_url || "/images/hero-incense.jpg"}
          alt="Hand-rolled Sundaram natural masala incense sticks with rising aromatic smoke"
          fill
          priority
          sizes="100vw"
          className="hero-parallax-layer object-cover object-center opacity-70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-plum-deep/95 via-plum-deep/75 to-plum-deep/35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-plum-deep via-transparent to-plum-deep/40"
        />
      </div>

      {/* Foreground Content */}
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-36">
        <div className="max-w-2xl space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-plum-deep/65 backdrop-blur-xs px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-gold-light"
          >
            <Sparkles className="h-3.5 w-3.5 text-saffron" aria-hidden="true" />
            <span>{section.eyebrow || "Sundaram • The Beauty of Devotion"}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="font-serif text-4xl sm:text-5xl lg:text-6xl xl:text-[4.25rem] font-semibold tracking-tight text-ivory-light leading-[1.08]"
          >
            {section.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16 }}
            className="text-base sm:text-lg lg:text-xl text-ivory/90 leading-relaxed max-w-xl"
          >
            {section.subtitle}
          </motion.p>

          {section.body && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.22 }}
              className="text-sm text-ivory/75 max-w-lg"
            >
              {section.body}
            </motion.p>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.28 }}
            className="flex flex-wrap items-center gap-3.5 pt-2"
          >
            <Link
              href={section.cta_primary_href || "/products"}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-semibold text-plum-deep shadow-lg transition hover:bg-gold-light"
            >
              {section.cta_primary_label || "Explore Collections"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href={section.cta_secondary_href || "/wholesale"}
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-gold/50 bg-plum-deep/60 backdrop-blur-xs px-6 py-3 text-sm font-semibold text-ivory-light transition hover:bg-white/12"
            >
              <Building2 className="h-4 w-4 text-gold-light" aria-hidden="true" />
              {section.cta_secondary_label || "Become a Business Partner"}
            </Link>

            <Link
              href="/api/catalogue/pdf"
              className="inline-flex min-h-12 items-center gap-2 rounded-full px-4 py-3 text-xs font-semibold text-gold-light/90 underline-offset-4 hover:underline"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              Download PDF Catalogue
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
