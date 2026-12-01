import type { Metadata } from "next";
import { requireStaffUser } from "@/lib/auth/roles";
import {
  getAdminEnquiries,
  getAdminStaffList,
} from "@/lib/data/admin-queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { EnquiryCrmManager } from "@/components/admin/EnquiryCrmManager";

export const metadata: Metadata = {
  title: "Enquiry CRM",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const staff = await requireStaffUser(["super_admin", "sales_manager"]);
  const [enquiries, allStaff] = await Promise.all([
    getAdminEnquiries(),
    getAdminStaffList(),
  ]);

  const salesStaff = allStaff.filter(
    (s) =>
      s.is_active &&
      s.roles.some((r) => r === "super_admin" || r === "sales_manager")
  );

  return (
    <AdminShell staff={staff}>
      <EnquiryCrmManager enquiries={enquiries} salesStaff={salesStaff} />
    </AdminShell>
  );
}
