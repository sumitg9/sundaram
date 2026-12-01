import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "Terms of use for Sundaram product catalogue and wholesale portal.",
};

export default function TermsPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 space-y-6">
        <h1 className="font-serif text-4xl font-semibold text-plum-deep">
          Terms of Use
        </h1>
        <p className="text-sm text-muted">
          This website serves as Sundaram&apos;s official brand showcase,
          manufacturing overview, and wholesale/trade enquiry portal.
        </p>
        <div className="space-y-4 text-sm text-charcoal/90 leading-relaxed">
          <h2 className="font-serif text-2xl font-semibold text-plum-deep">
            Catalogue &amp; Specifications
          </h2>
          <p>
            Product descriptions, pack configurations, and wholesale supply
            availability are provided for informational and trade enquiry
            purposes. Final wholesale pricing, minimum order quantities, and
            dispatch schedules are confirmed via formal trade quotation.
          </p>
          <h2 className="font-serif text-2xl font-semibold text-plum-deep">
            Brand Identity
          </h2>
          <p>
            The Sundaram name, lotus emblem, and tagline (&ldquo;The beauty of
            devotion&rdquo;) belong to the brand and may not be reproduced
            without written authorization.
          </p>
        </div>
      </div>
    </PublicShell>
  );
}
