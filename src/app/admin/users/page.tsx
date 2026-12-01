import type { Metadata } from "next";
import { requireStaffUser } from "@/lib/auth/roles";
import { getAdminStaffList } from "@/lib/data/admin-queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { UserRoleManager } from "@/components/admin/UserRoleManager";

export const metadata: Metadata = {
  title: "Staff & Role Management",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const staff = await requireStaffUser(["super_admin"]);
  const staffList = await getAdminStaffList();

  return (
    <AdminShell staff={staff}>
      <UserRoleManager staffList={staffList} />
    </AdminShell>
  );
}
