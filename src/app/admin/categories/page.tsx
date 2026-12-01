import type { Metadata } from "next";
import { requireStaffUser } from "@/lib/auth/roles";
import { getAdminCategories } from "@/lib/data/admin-queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const metadata: Metadata = {
  title: "Category Management",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const staff = await requireStaffUser(["super_admin", "content_manager"]);
  const categories = await getAdminCategories();

  return (
    <AdminShell staff={staff}>
      <CategoryManager categories={categories} />
    </AdminShell>
  );
}
