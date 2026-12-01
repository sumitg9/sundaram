import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSupabaseEnv } from "@/lib/supabase/config";
import { getCurrentStaffUser } from "@/lib/auth/roles";
import { AdminLoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const staff = await getCurrentStaffUser();
  if (staff) {
    redirect("/admin");
  }

  const params = await searchParams;
  const { isConfigured } = getSupabaseEnv();

  return (
    <AdminLoginForm
      supabaseConfigured={isConfigured}
      redirectPath={params.redirect || "/admin"}
    />
  );
}
