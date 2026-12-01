"use server";

import { revalidatePath } from "next/cache";
import { requireStaffUser } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";
import type { EnquiryStatus } from "@/types/database";

export async function updateEnquiryStatusAction(
  enquiryId: string,
  status: EnquiryStatus
) {
  const staff = await requireStaffUser(["super_admin", "sales_manager"]);
  const supabase = await createClient();
  if (!supabase) return { error: "Database unavailable." };

  const { error } = await supabase
    .from("enquiries")
    .update({ status })
    .eq("id", enquiryId);

  if (error) return { error: error.message };

  await supabase.from("enquiry_notes").insert({
    enquiry_id: enquiryId,
    author_id: staff.id,
    note: `Status updated to ${status.replace(/_/g, " ")}`,
    status_snapshot: status,
  });

  await supabase.from("audit_logs").insert({
    actor_id: staff.id,
    action: "enquiry.status_updated",
    entity_type: "enquiry",
    entity_id: enquiryId,
    details: { status },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
  return { success: true };
}

export async function addEnquiryNoteAction(
  enquiryId: string,
  note: string,
  currentStatus?: EnquiryStatus
) {
  const staff = await requireStaffUser(["super_admin", "sales_manager"]);
  if (!note.trim()) return { error: "Please enter a note." };

  const supabase = await createClient();
  if (!supabase) return { error: "Database unavailable." };

  const { error } = await supabase.from("enquiry_notes").insert({
    enquiry_id: enquiryId,
    author_id: staff.id,
    note: note.trim(),
    status_snapshot: currentStatus || null,
  });

  if (error) return { error: error.message };

  revalidatePath("/admin/enquiries");
  return { success: true };
}

export async function assignEnquiryAction(
  enquiryId: string,
  assignedToUserId: string
) {
  const staff = await requireStaffUser(["super_admin", "sales_manager"]);
  const supabase = await createClient();
  if (!supabase) return { error: "Database unavailable." };

  if (!assignedToUserId) {
    await supabase
      .from("enquiry_assignments")
      .delete()
      .eq("enquiry_id", enquiryId);
  } else {
    const { error } = await supabase.from("enquiry_assignments").upsert(
      {
        enquiry_id: enquiryId,
        assigned_to: assignedToUserId,
        assigned_by: staff.id,
        assigned_at: new Date().toISOString(),
      },
      { onConflict: "enquiry_id" }
    );
    if (error) return { error: error.message };
  }

  await supabase.from("audit_logs").insert({
    actor_id: staff.id,
    action: "enquiry.assigned",
    entity_type: "enquiry",
    entity_id: enquiryId,
    details: { assigned_to: assignedToUserId || null },
  });

  revalidatePath("/admin/enquiries");
  return { success: true };
}
