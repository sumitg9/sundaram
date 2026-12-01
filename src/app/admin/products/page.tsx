import type { Metadata } from "next";
import { hasAnyRole, requireStaffUser } from "@/lib/auth/roles";
import {
  getAdminCategories,
  getAdminProducts,
} from "@/lib/data/admin-queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductManager } from "@/components/admin/ProductManager";

export const metadata: Metadata = {
  title: "Product Management",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const staff = await requireStaffUser(["super_admin", "content_manager"]);
  const [products, categories, params] = await Promise.all([
    getAdminProducts(),
    getAdminCategories(),
    searchParams,
  ]);

  return (
    <AdminShell staff={staff}>
      <ProductManager
        initialProducts={products}
        categories={categories}
        isSuperAdmin={hasAnyRole(staff, ["super_admin"])}
        openNewOnLoad={params.new === "1"}
      />
    </AdminShell>
  );
}
