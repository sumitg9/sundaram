import Link from "next/link";
import { Mail, MapPin, Phone, MessageCircle, FileDown } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { NewsletterForm } from "./NewsletterForm";
import { getWhatsAppHref, isPlaceholderContact } from "@/lib/utils";
import type {
  BusinessContactSettings,
  Category,
  SocialLinksSettings,
} from "@/types/database";

interface SiteFooterProps {
  categories: Category[];
  contact: BusinessContactSettings;
  social: SocialLinksSettings;
}

export function SiteFooter({ categories, contact, social }: SiteFooterProps) {
  const whatsappHref = getWhatsAppHref(
    contact.whatsapp,
    "Hello Sundaram Team, I would like to enquire about your incense products and wholesale supply."
  );
  const hasRealWhatsapp = whatsappHref !== "#whatsapp-configure";

  const activeSocials = [
    { label: "Instagram", href: social.instagram },
    { label: "Facebook", href: social.facebook },
    { label: "LinkedIn", href: social.linkedin },
    { label: "YouTube", href: social.youtube },
  ].filter((s) => s.href && s.href.startsWith("http"));

  return (
    <footer className="mt-auto bg-plum-deep text-ivory-light border-t border-gold/25">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo variant="transparent" />
            <p className="text-sm leading-relaxed text-ivory/80 max-w-sm">
              Thoughtfully manufactured incense sticks crafted for daily
              devotion, serene living spaces, and dependable retail &amp;
              wholesale partnerships across India.
            </p>
            <div className="pt-1">
              <Link
                href="/api/catalogue/pdf"
                className="inline-flex items-center gap-2 rounded-full border border-gold/35 px-4 py-2 text-xs font-semibold text-gold-light transition hover:bg-gold/15"
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                Download Product Catalogue (PDF)
              </Link>
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="font-serif text-lg font-semibold text-gold-light">
              Collections
            </h2>
            <ul className="space-y-2 text-sm text-ivory/80">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="hover:text-gold-light transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/products"
                  className="text-gold-light/90 hover:text-gold-light font-medium"
                >
                  All Products
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="font-serif text-lg font-semibold text-gold-light">
              Company &amp; Trade
            </h2>
            <ul className="space-y-2 text-sm text-ivory/80">
              <li>
                <Link href="/manufacturing" className="hover:text-gold-light">
                  Our Manufacturing
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-gold-light">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/why-choose-us" className="hover:text-gold-light">
                  Why Choose Us
                </Link>
              </li>
              <li>
                <Link href="/wholesale" className="hover:text-gold-light">
                  Wholesale &amp; Distributors
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-gold-light">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-gold-light text-ivory/60">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div className="lg:col-span-4 space-y-5">
            <div className="space-y-2.5">
              <h2 className="font-serif text-lg font-semibold text-gold-light">
                Business Contact
              </h2>
              <ul className="space-y-2 text-sm text-ivory/80">
                <li className="flex items-start gap-2.5">
                  <MapPin
                    className="h-4 w-4 text-gold mt-1 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{contact.address}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone
                    className="h-4 w-4 text-gold shrink-0"
                    aria-hidden="true"
                  />
                  {isPlaceholderContact(contact.phone) ? (
                    <span className="text-ivory/65">{contact.phone}</span>
                  ) : (
                    <a
                      href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                      className="hover:text-gold-light"
                    >
                      {contact.phone}
                    </a>
                  )}
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail
                    className="h-4 w-4 text-gold shrink-0"
                    aria-hidden="true"
                  />
                  {isPlaceholderContact(contact.email) ? (
                    <span className="text-ivory/65">{contact.email}</span>
                  ) : (
                    <a
                      href={`mailto:${contact.email}`}
                      className="hover:text-gold-light"
                    >
                      {contact.email}
                    </a>
                  )}
                </li>
                {hasRealWhatsapp && (
                  <li>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-gold-light hover:underline"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      WhatsApp Trade Desk
                    </a>
                  </li>
                )}
              </ul>
            </div>

            <div className="space-y-2 pt-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-gold-light/90">
                Trade &amp; Collection Updates
              </p>
              <NewsletterForm />
            </div>

            {activeSocials.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1 text-xs text-ivory/75">
                {activeSocials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-white/15 px-3 py-1 hover:border-gold/50 hover:text-gold-light"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="gold-rule my-10 opacity-40" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/65">
          <p>
            © {new Date().getFullYear()} {contact.brand_name}. All rights
            reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/privacy-policy" className="hover:text-gold-light">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-gold-light">
              Terms of Use
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
