import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/config";
import type { AppRole, StaffUser } from "@/types/database";

export async function getCurrentStaffUser(): Promise<StaffUser | null> {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return null;
  }

  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, is_active")
    .eq("id", user.id)
    .maybeSingle();

  const { data: rolesRows } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  const roles = (rolesRows ?? []).map((r) => r.role as AppRole);

  if (!profile || !profile.is_active || roles.length === 0) {
    return null;
  }

  return {
    id: profile.id,
    email: profile.email,
    full_name: profile.full_name || profile.email,
    is_active: profile.is_active,
    roles,
  };
}

export async function requireStaffUser(
  allowedRoles?: AppRole[]
): Promise<StaffUser> {
  const staff = await getCurrentStaffUser();
  if (!staff) {
    redirect("/admin/login");
  }

  if (
    allowedRoles &&
    allowedRoles.length > 0 &&
    !staff.roles.some((r) => allowedRoles.includes(r))
  ) {
    redirect("/admin?forbidden=1");
  }

  return staff;
}

export function hasAnyRole(staff: StaffUser | null, roles: AppRole[]): boolean {
  if (!staff) return false;
  return staff.roles.some((r) => roles.includes(r));
}
