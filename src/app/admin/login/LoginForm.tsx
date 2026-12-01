"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Lock, ArrowLeft, AlertCircle } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { loginAdmin, type LoginState } from "./actions";

export function AdminLoginForm({
  supabaseConfigured,
  redirectPath,
}: {
  supabaseConfigured: boolean;
  redirectPath: string;
}) {
  const [state, formAction, isPending] = useActionState<LoginState, FormData>(
    loginAdmin,
    {}
  );
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="min-h-screen flex flex-col justify-center bg-plum-deep px-4 py-12 text-ivory-light">
      <div className="mx-auto w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <BrandLogo variant="transparent" href="/" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-light">
            Staff &amp; Operations Portal
          </p>
        </div>

        <div className="rounded-2xl border border-gold/30 bg-ivory-light p-7 sm:p-8 text-charcoal shadow-2xl space-y-5">
          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-semibold text-plum-deep">
              Admin Sign In
            </h1>
            <p className="text-xs text-muted">
              Authorized Super Admins, Content Managers, and Sales Managers
              only.
            </p>
          </div>

          {!supabaseConfigured && (
            <div
              role="status"
              className="rounded-xl border border-saffron/60 bg-saffron/12 p-3.5 text-xs text-charcoal flex items-start gap-2.5"
            >
              <AlertCircle
                className="h-4 w-4 text-terracotta shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">Supabase Not Connected Yet</p>
                <p className="text-muted mt-0.5">
                  Configure <code>.env.local</code> and run the SQL migrations
                  in <code>supabase/migrations/</code> to enable live admin sign
                  in.
                </p>
              </div>
            </div>
          )}

          {state?.error && (
            <div
              role="alert"
              className="rounded-xl border border-red-300 bg-red-50 p-3.5 text-xs font-medium text-red-800"
            >
              {state.error}
            </div>
          )}

          <form action={formAction} className="space-y-4">
            <input type="hidden" name="redirect" value={redirectPath} />

            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-charcoal mb-1"
              >
                Staff Email
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                className="w-full min-h-11 rounded-lg border border-border-warm bg-white px-3.5 text-sm"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-charcoal"
                >
                  Password
                </label>
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-plum hover:underline"
                >
                  {showPassword ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      Hide
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      Show
                    </>
                  )}
                </button>
              </div>
              <input
                id="admin-password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                className="w-full min-h-11 rounded-lg border border-border-warm bg-white px-3.5 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-plum px-6 py-2.5 text-sm font-semibold text-ivory-light transition hover:bg-plum-deep disabled:opacity-60"
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              {isPending ? "Signing In..." : "Sign In to Dashboard"}
            </button>
          </form>

          <div className="border-t border-border-warm pt-4 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-plum hover:text-terracotta"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
