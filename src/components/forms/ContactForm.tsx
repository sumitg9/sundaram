"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CheckCircle2, Send } from "lucide-react";
import {
  baseEnquirySchema,
  type BaseEnquiryInput,
} from "@/lib/validators/enquiries";

export function ContactForm() {
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const form = useForm<BaseEnquiryInput>({
    resolver: zodResolver(baseEnquirySchema),
    mode: "onBlur",
    defaultValues: {
      enquiry_type: "general",
      contact_person: "",
      email: "",
      phone: "",
      message: "",
      interested_categories: [],
      source_page: "/contact",
      company_website: "",
    },
  });

  async function onSubmit(values: BaseEnquiryInput) {
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          subject: `Contact Form (${values.enquiry_type})`,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Please verify your details.");
        return;
      }
      setSubmittedRef(json.reference_code);
      toast.success("Message received. Our team will respond shortly.");
    } catch {
      toast.error("Network error sending message.");
    }
  }

  if (submittedRef) {
    return (
      <div className="rounded-2xl border border-jade/30 bg-white p-8 text-center space-y-4">
        <CheckCircle2
          className="mx-auto h-11 w-11 text-jade"
          aria-hidden="true"
        />
        <h3 className="font-serif text-2xl font-semibold text-plum-deep">
          Thank You for Reaching Out
        </h3>
        <p className="text-sm text-charcoal/85">
          Your enquiry has been recorded with reference{" "}
          <span className="font-mono font-semibold text-plum">
            {submittedRef}
          </span>
          .
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmittedRef(null);
            form.reset();
          }}
          className="inline-flex min-h-10 items-center rounded-full border border-plum/30 px-5 py-2 text-xs font-semibold text-plum"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="rounded-2xl border border-border-warm bg-white p-6 sm:p-8 shadow-sm space-y-4"
      noValidate
    >
      <input
        type="text"
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
        {...form.register("company_website")}
      />

      <div>
        <label
          htmlFor="ct-name"
          className="block text-xs font-semibold text-charcoal mb-1"
        >
          Full Name <span aria-hidden="true">*</span>
        </label>
        <input
          id="ct-name"
          type="text"
          required
          autoComplete="name"
          {...form.register("contact_person")}
          className="w-full min-h-11 rounded-lg border border-border-warm px-3.5 text-sm"
        />
        {form.formState.errors.contact_person && (
          <p className="mt-1 text-xs text-red-700" role="alert">
            {form.formState.errors.contact_person.message}
          </p>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="ct-email"
            className="block text-xs font-semibold text-charcoal mb-1"
          >
            Email <span aria-hidden="true">*</span>
          </label>
          <input
            id="ct-email"
            type="email"
            required
            autoComplete="email"
            {...form.register("email")}
            className="w-full min-h-11 rounded-lg border border-border-warm px-3.5 text-sm"
          />
          {form.formState.errors.email && (
            <p className="mt-1 text-xs text-red-700" role="alert">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="ct-phone"
            className="block text-xs font-semibold text-charcoal mb-1"
          >
            Phone <span aria-hidden="true">*</span>
          </label>
          <input
            id="ct-phone"
            type="tel"
            required
            autoComplete="tel"
            {...form.register("phone")}
            className="w-full min-h-11 rounded-lg border border-border-warm px-3.5 text-sm"
          />
          {form.formState.errors.phone && (
            <p className="mt-1 text-xs text-red-700" role="alert">
              {form.formState.errors.phone.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="ct-type"
          className="block text-xs font-semibold text-charcoal mb-1"
        >
          Inquiry Type
        </label>
        <select
          id="ct-type"
          {...form.register("enquiry_type")}
          className="w-full min-h-11 rounded-lg border border-border-warm bg-white px-3 text-sm"
        >
          <option value="general">General</option>
          <option value="product">Product Information</option>
          <option value="retail">Retail Partnership</option>
          <option value="wholesale">Wholesale</option>
          <option value="distribution">Distribution</option>
          <option value="bulk_order">Bulk Order</option>
          <option value="corporate_gifting">Corporate Gifting</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="ct-message"
          className="block text-xs font-semibold text-charcoal mb-1"
        >
          Message <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="ct-message"
          rows={4}
          required
          {...form.register("message")}
          className="w-full rounded-lg border border-border-warm p-3.5 text-sm"
        />
        {form.formState.errors.message && (
          <p className="mt-1 text-xs text-red-700" role="alert">
            {form.formState.errors.message.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={form.formState.isSubmitting}
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-plum px-7 py-3 text-sm font-semibold text-ivory-light transition hover:bg-plum-deep disabled:opacity-60"
      >
        <Send className="h-4 w-4" aria-hidden="true" />
        {form.formState.isSubmitting ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
