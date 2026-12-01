"use server";

import { revalidatePath } from "next/cache";
import { requireStaffUser } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { AppRole } from "@/types/database";

export async function createStaffUserAction(input: {
  email: string;
  full_name: string;
  password: string;
  role: AppRole;
}) {
  const actor = await requireStaffUser(["super_admin"]);
  const admin = createAdminClient();
  if (!admin) {
    return {
      error:
        "SUPABASE_SECRET_KEY is required on the server to create staff accounts from the dashboard.",
    };
  }

  const { data: created, error } = await admin.auth.admin.createUser({
    email: input.email.trim().toLowerCase(),
    password: input.password,
    email_confirm: true,
    user_metadata: { full_name: input.full_name.trim() },
  });

  if (error || !created.user) {
    return { error: error?.message || "Failed to create staff user." };
  }

  await admin.from("profiles").upsert({
    id: created.user.id,
    email: input.email.trim().toLowerCase(),
    full_name: input.full_name.trim(),
    is_active: true,
  });

  const { error: roleErr } = await admin.from("user_roles").insert({
    user_id: created.user.id,
    role: input.role,
    assigned_by: actor.id,
  });

  if (roleErr) return { error: roleErr.message };

  await admin.from("audit_logs").insert({
    actor_id: actor.id,
    action: "staff.created",
    entity_type: "user",
    entity_id: created.user.id,
    details: { role: input.role },
  });

  revalidatePath("/admin/users");
  return { success: true };
}

export async function toggleUserRoleAction(
  userId: string,
  role: AppRole,
  enabled: boolean
) {
  const actor = await requireStaffUser(["super_admin"]);
  const supabase = createAdminClient() ?? (await createClient());
  if (!supabase) return { error: "Database unavailable." };

  if (actor.id === userId && role === "super_admin" && !enabled) {
    return { error: "You cannot remove your own super_admin role." };
  }

  if (enabled) {
    const { error } = await supabase
      .from("user_roles")
      .upsert(
        { user_id: userId, role, assigned_by: actor.id },
        { onConflict: "user_id,role" }
      );
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase
      .from("user_roles")
      .delete()
      .eq("user_id", userId)
      .eq("role", role);
    if (error) return { error: error.message };
  }

  revalidatePath("/admin/users");
  return { success: true };
}

export async function toggleUserActiveAction(
  userId: string,
  isActive: boolean
) {
  const actor = await requireStaffUser(["super_admin"]);
  if (actor.id === userId && !isActive) {
    return { error: "You cannot deactivate your own account." };
  }

  const supabase = createAdminClient() ?? (await createClient());
  if (!supabase) return { error: "Database unavailable." };

  const { error } = await supabase
    .from("profiles")
    .update({ is_active: isActive })
    .eq("id", userId);
  if (error) return { error: error.message };

  revalidatePath("/admin/users");
  return { success: true };
}
