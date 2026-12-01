import type { Metadata } from "next";
import { requireStaffUser } from "@/lib/auth/roles";
import { getAdminCmsData } from "@/lib/data/admin-queries";
import { AdminShell } from "@/components/admin/AdminShell";
import { ContentManager } from "@/components/admin/ContentManager";

export const metadata: Metadata = {
  title: "Content & Settings CMS",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const staff = await requireStaffUser(["super_admin", "content_manager"]);
  const cms = await getAdminCmsData();

  return (
    <AdminShell staff={staff}>
      <ContentManager
        sections={cms.sections}
        capabilities={cms.capabilities}
        testimonials={cms.testimonials}
        settings={cms.settings}
      />
    </AdminShell>
  );
}
