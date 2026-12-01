"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  MessageSquare,
  FileText,
  FileDown,
  Users,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { cn } from "@/lib/utils";
import type { AppRole, StaffUser } from "@/types/database";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  roles: AppRole[];
}

const ADMIN_NAV: NavItem[] = [
  {
    label: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
    roles: ["super_admin", "content_manager", "sales_manager"],
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: Package,
    roles: ["super_admin", "content_manager"],
  },
  {
    label: "Categories",
    href: "/admin/categories",
    icon: FolderTree,
    roles: ["super_admin", "content_manager"],
  },
  {
    label: "Enquiries CRM",
    href: "/admin/enquiries",
    icon: MessageSquare,
    roles: ["super_admin", "sales_manager"],
  },
  {
    label: "Content & Settings",
    href: "/admin/content",
    icon: FileText,
    roles: ["super_admin", "content_manager"],
  },
  {
    label: "Catalogue PDF",
    href: "/admin/catalogue",
    icon: FileDown,
    roles: ["super_admin", "content_manager", "sales_manager"],
  },
  {
    label: "Staff & Roles",
    href: "/admin/users",
    icon: Users,
    roles: ["super_admin"],
  },
];

function AdminSidebar({
  staff,
  pathname,
  visibleNav,
  onNavigate,
}: {
  staff: StaffUser;
  pathname: string;
  visibleNav: NavItem[];
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col justify-between bg-plum-deep text-ivory-light p-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <BrandLogo variant="compact" href="/admin" />
          {onNavigate && (
            <button
              type="button"
              onClick={onNavigate}
              aria-label="Close admin navigation"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <nav aria-label="Admin navigation" className="space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-gold text-plum-deep font-semibold"
                    : "text-ivory-light/85 hover:bg-white/10"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-white/15 pt-4">
        <div className="rounded-xl bg-white/8 p-3 text-xs space-y-1">
          <p className="font-semibold text-gold-light truncate">
            {staff.full_name}
          </p>
          <p className="text-ivory/65 truncate">{staff.email}</p>
          <div className="flex flex-wrap gap-1 pt-1">
            {staff.roles.map((r) => (
              <span
                key={r}
                className="rounded-full bg-gold/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold-light"
              >
                {r.replace("_", " ")}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/20 px-3 py-2 text-xs font-medium hover:bg-white/10"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Public Site
          </Link>
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg border border-terracotta/50 bg-terracotta/15 px-3 py-2 text-xs font-semibold text-ivory-light hover:bg-terracotta/30"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function AdminShell({
  staff,
  children,
}: {
  staff: StaffUser;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const visibleNav = ADMIN_NAV.filter((item) =>
    staff.roles.some((r) => item.roles.includes(r))
  );

  function openMobile() {
    setMobileOpen(true);
    dialogRef.current?.showModal();
  }

  return (
    <div className="min-h-screen bg-ivory-light flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 border-r border-gold/20">
        <div className="sticky top-0 h-screen">
          <AdminSidebar
            staff={staff}
            pathname={pathname}
            visibleNav={visibleNav}
          />
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between bg-plum-deep text-ivory-light px-4 py-3 border-b border-gold/20">
        <BrandLogo variant="compact" href="/admin" />
        <button
          type="button"
          onClick={openMobile}
          aria-expanded={mobileOpen}
          aria-label="Open admin menu"
          className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-full border border-gold/35"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      {/* Mobile Drawer */}
      <dialog
        ref={dialogRef}
        aria-label="Admin menu"
        onClose={() => setMobileOpen(false)}
        className="m-0 h-full max-h-none w-72 max-w-[85vw] p-0 bg-transparent border-0"
      >
        <AdminSidebar
          staff={staff}
          pathname={pathname}
          visibleNav={visibleNav}
          onNavigate={() => {
            setMobileOpen(false);
            dialogRef.current?.close();
          }}
        />
      </dialog>

      {/* Main Content */}
      <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full">
        {children}
      </main>
    </div>
  );
}
