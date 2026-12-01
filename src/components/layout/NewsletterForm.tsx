"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ArrowRight, CheckCircle2 } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "footer" }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Could not subscribe. Please try again.");
      } else {
        setSubscribed(true);
        setEmail("");
        toast.success("Thank you for subscribing to Sundaram updates.");
      }
    } catch {
      toast.error("Network error while subscribing.");
    } finally {
      setSubmitting(false);
    }
  }

  if (subscribed) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-gold/30 bg-white/5 px-4 py-3 text-sm text-gold-light">
        <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Subscribed to collection & wholesale announcements.</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
      <label htmlFor="footer-newsletter-email" className="visually-hidden">
        Email address for Sundaram newsletter
      </label>
      <input
        id="footer-newsletter-email"
        name="email"
        type="email"
        required
        autoComplete="email"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your business email"
        className="min-h-11 flex-1 rounded-full border border-gold/30 bg-white/8 px-4 py-2.5 text-sm text-ivory-light placeholder:text-ivory/50 focus:border-gold focus:bg-white/12"
      />
      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-plum-deep transition hover:bg-gold-light disabled:opacity-60"
      >
        {submitting ? "Joining..." : "Subscribe"}
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  );
}
