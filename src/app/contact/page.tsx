import type { Metadata } from "next";
import Link from "next/link";
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Building2,
} from "lucide-react";
import { PublicShell } from "@/components/layout/PublicShell";
import { ContactForm } from "@/components/forms/ContactForm";
import { getPublicSiteSettings } from "@/lib/data/public-queries";
import { getWhatsAppHref, isPlaceholderContact } from "@/lib/utils";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Contact Us — Sundaram Trade & Customer Desk",
  description:
    "Reach Sundaram for product enquiries, retail partnerships, wholesale quotes, regional distribution, and bulk orders.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const { contact } = await getPublicSiteSettings();
  const waHref = getWhatsAppHref(
    contact.whatsapp,
    "Hello Sundaram Team, I would like to connect regarding your incense collections."
  );
  const hasRealWa = waHref !== "#whatsapp-configure";

  return (
    <PublicShell>
      <section className="bg-plum-deep text-ivory-light border-b border-gold/25">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
            Get in Touch
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold">
            Contact Sundaram
          </h1>
          <p className="text-sm sm:text-base text-ivory/85 max-w-2xl">
            Questions about our fragrance collections, retail stocking, or
            wholesale distribution? Connect directly with our team.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-12 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-border-warm bg-ivory-card p-6 space-y-5">
            <h2 className="font-serif text-2xl font-semibold text-plum-deep">
              Business &amp; Trade Desk
            </h2>

            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-plum shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-plum-deep">Address</p>
                  <p className="text-muted">{contact.address}</p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-plum shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-plum-deep">Phone</p>
                  {isPlaceholderContact(contact.phone) ? (
                    <p className="text-muted">{contact.phone}</p>
                  ) : (
                    <a
                      href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                      className="text-plum hover:underline"
                    >
                      {contact.phone}
                    </a>
                  )}
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-plum shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-plum-deep">Email</p>
                  {isPlaceholderContact(contact.email) ? (
                    <p className="text-muted">{contact.email}</p>
                  ) : (
                    <a
                      href={`mailto:${contact.email}`}
                      className="text-plum hover:underline"
                    >
                      {contact.email}
                    </a>
                  )}
                </div>
              </li>

              <li className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-plum shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-plum-deep">Business Hours</p>
                  <p className="text-muted">{contact.business_hours}</p>
                </div>
              </li>
            </ul>

            <div className="flex flex-wrap gap-3 pt-2">
              {hasRealWa ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-jade px-5 py-2.5 text-xs font-semibold text-white hover:bg-jade/90"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Chat on WhatsApp
                </a>
              ) : (
                <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border-warm px-4 py-2 text-xs text-muted">
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp number configurable in Admin
                </span>
              )}

              <Link
                href="/wholesale"
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-terracotta px-5 py-2.5 text-xs font-semibold text-white hover:bg-terracotta/90"
              >
                <Building2 className="h-4 w-4" aria-hidden="true" />
                Wholesale Form
              </Link>
            </div>
          </div>

          {/* Map Integration */}
          <div className="rounded-2xl border border-border-warm bg-ivory-card overflow-hidden">
            {contact.map_embed_url ? (
              <iframe
                title="Sundaram Business Location Map"
                src={contact.map_embed_url}
                className="h-64 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="p-6 text-center space-y-1.5 bg-ivory/60">
                <MapPin className="mx-auto h-6 w-6 text-plum/60" aria-hidden="true" />
                <p className="text-sm font-semibold text-plum-deep">
                  Location Map Placeholder
                </p>
                <p className="text-xs text-muted">
                  Add your verified Google Maps Embed URL in Admin &gt; Content
                  &amp; Settings to display an interactive map here.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </section>
    </PublicShell>
  );
}
