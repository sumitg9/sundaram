import type { Metadata } from "next";
import { PublicShell } from "@/components/layout/PublicShell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for Sundaram website and wholesale enquiries.",
};

export default function PrivacyPolicyPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 space-y-6">
        <h1 className="font-serif text-4xl font-semibold text-plum-deep">
          Privacy Policy
        </h1>
        <p className="text-sm text-muted">
          Sundaram respects the privacy of visitors, retailers, distributors,
          and trade partners submitting enquiries on this website.
        </p>
        <div className="space-y-4 text-sm text-charcoal/90 leading-relaxed">
          <h2 className="font-serif text-2xl font-semibold text-plum-deep">
            Information Collected
          </h2>
          <p>
            When you submit a product, contact, or wholesale enquiry, or
            subscribe to updates, we collect the contact and business details you
            voluntarily provide (such as name, business name, email, phone
            number, city, and enquiry notes).
          </p>
          <h2 className="font-serif text-2xl font-semibold text-plum-deep">
            How We Use Information
          </h2>
          <p>
            Submitted business enquiries are stored securely in our private
            administrative CRM solely to respond to your request, prepare trade
            quotations, and coordinate business communications. We do not sell
            or publicly expose customer enquiry information.
          </p>
        </div>
      </div>
    </PublicShell>
  );
}
