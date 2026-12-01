import { type ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import {
  getPublicSiteSettings,
  getPublishedCategories,
} from "@/lib/data/public-queries";

export async function PublicShell({ children }: { children: ReactNode }) {
  const [categories, settings] = await Promise.all([
    getPublishedCategories(),
    getPublicSiteSettings(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-ivory-light text-charcoal">
      <SiteHeader categories={categories} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter
        categories={categories}
        contact={settings.contact}
        social={settings.social}
      />
    </div>
  );
}
