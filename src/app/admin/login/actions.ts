"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSupabaseEnv } from "@/lib/supabase/config";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export interface LoginState {
  error?: string;
}

export async function loginAdmin(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return {
      error:
        "Supabase environment variables are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.",
    };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid credentials." };
  }

  const supabase = await createClient();
  if (!supabase) {
    return { error: "Supabase client could not be initialized." };
  }

  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error || !data.user) {
    return { error: "Invalid email or password." };
  }

  // Verify the signed-in user actually holds an active staff role
  const { data: roleRows } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", data.user.id);

  if (!roleRows || roleRows.length === 0) {
    await supabase.auth.signOut();
    return {
      error:
        "Your account does not have an assigned admin role. Contact a Super Admin.",
    };
  }

  const redirectTo =
    (formData.get("redirect") as string | null)?.startsWith("/admin")
      ? (formData.get("redirect") as string)
      : "/admin";

  revalidatePath("/admin", "layout");
  redirect(redirectTo);
}
