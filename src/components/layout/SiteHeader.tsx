"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X, FileDown, Building2 } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/database";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Our Manufacturing", href: "/manufacturing" },
  { label: "About Us", href: "/about" },
  { label: "Why Choose Us", href: "/why-choose-us" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const drawer = dialogRef.current;
    const scroller = scrollerRef.current;
    const sheet = sheetRef.current;
    if (!drawer || !scroller || !sheet) return;

    if (!CSS.supports("animation-timeline: scroll()")) {
      const handleScroll = () => {
        const ratio = Math.max(
          0,
          Math.min(1, 1 - scroller.scrollLeft / Math.max(1, sheet.offsetWidth))
        );
        drawer.style.setProperty("--drawer-backdrop", String(ratio));
      };
      scroller.addEventListener("scroll", handleScroll, { passive: true });
      return () => scroller.removeEventListener("scroll", handleScroll);
    }
  }, []);

  useEffect(() => {
    const drawer = dialogRef.current;
    const sheet = sheetRef.current;
    if (!drawer || !sheet) return;

    const visibleThreshold = 1 / Math.max(320, window.innerWidth);
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        if (entry.intersectionRatio < visibleThreshold && drawer.open) {
          drawer.close();
          setDrawerOpen(false);
        }
        if (entry.intersectionRatio >= 0.99) {
          setDrawerOpen(true);
        }
      },
      { root: drawer, threshold: [visibleThreshold, 1] }
    );
    observer.observe(sheet);
    return () => observer.disconnect();
  }, []);

  async function openDrawer() {
    const drawer = dialogRef.current;
    const scroller = scrollerRef.current;
    if (!drawer || !scroller) return;

    drawer.showModal();
    if (!CSS.supports("scroll-initial-target", "nearest")) {
      scroller.scrollTo({ left: scroller.offsetWidth, behavior: "instant" });
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r))
      );
    }
    scroller.scrollTo({ left: 0, behavior: "auto" });
  }

  function closeDrawer() {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollTo({ left: scroller.offsetWidth, behavior: "auto" });
  }

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 transition-all duration-300 border-b",
          scrolled
            ? "bg-plum-deep/95 backdrop-blur-md border-gold/25 py-2.5 shadow-lg"
            : "bg-plum-deep/92 backdrop-blur-sm border-gold/15 py-3.5"
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <BrandLogo variant="compact" />

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-1 text-sm font-medium text-ivory-light/90"
          >
            <Link
              href="/"
              aria-current={pathname === "/" ? "page" : undefined}
              className={cn(
                "rounded-full px-3.5 py-2 transition-colors hover:text-gold-light",
                pathname === "/" ? "text-gold-light bg-white/10" : ""
              )}
            >
              Home
            </Link>

            {/* Collections Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCollectionsOpen(true)}
              onMouseLeave={() => setCollectionsOpen(false)}
            >
              <button
                type="button"
                aria-expanded={collectionsOpen}
                aria-haspopup="true"
                onClick={() => setCollectionsOpen((v) => !v)}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-3.5 py-2 transition-colors hover:text-gold-light",
                  pathname.startsWith("/categories")
                    ? "text-gold-light bg-white/10"
                    : ""
                )}
              >
                Collections
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform",
                    collectionsOpen ? "rotate-180" : ""
                  )}
                  aria-hidden="true"
                />
              </button>

              {collectionsOpen && (
                <div className="absolute left-0 top-full pt-2 w-72">
                  <div className="rounded-xl border border-gold/25 bg-plum-deep p-2 shadow-2xl">
                    <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-widest text-gold-light/80">
                      Fragrance Families
                    </p>
                    <ul className="space-y-1">
                      {categories.map((cat) => (
                        <li key={cat.id}>
                          <Link
                            href={`/categories/${cat.slug}`}
                            onClick={() => setCollectionsOpen(false)}
                            className="block rounded-lg px-3 py-2 text-sm text-ivory-light hover:bg-white/10 hover:text-gold-light transition-colors"
                          >
                            <span className="block font-medium">{cat.name}</span>
                            {cat.tagline && (
                              <span className="block text-xs text-ivory/65">
                                {cat.tagline}
                              </span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 border-t border-white/10 pt-2">
                      <Link
                        href="/products"
                        onClick={() => setCollectionsOpen(false)}
                        className="block rounded-lg px-3 py-1.5 text-xs font-semibold text-gold-light hover:bg-white/10"
                      >
                        View All Products →
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {NAV_LINKS.slice(1).map((item) => {
              const active =
                pathname === item.href ||
                (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-3.5 py-2 transition-colors hover:text-gold-light whitespace-nowrap",
                    active ? "text-gold-light bg-white/10" : ""
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Header Actions */}
          <div className="flex items-center gap-2.5">
            <Link
              href="/api/catalogue/pdf"
              className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-gold/40 px-3.5 py-2 text-xs font-semibold text-gold-light transition hover:bg-gold/15"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              Catalogue PDF
            </Link>

            <Link
              href="/wholesale"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-terracotta px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-terracotta/90 whitespace-nowrap"
            >
              <Building2 className="h-4 w-4" aria-hidden="true" />
              Wholesale Inquiry
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              className="inline-flex lg:hidden min-h-11 min-w-11 items-center justify-center rounded-full border border-gold/30 text-ivory-light hover:bg-white/10"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Accessible Native <dialog> Swipeable Mobile Navigation Drawer */}
      <dialog
        ref={dialogRef}
        id="mobile-nav-drawer"
        className="Drawer"
        aria-label="Mobile navigation"
        onClick={(e) => {
          if (sheetRef.current && !sheetRef.current.contains(e.target as Node)) {
            closeDrawer();
          }
        }}
        onCancel={(e) => {
          if (e.cancelable) {
            e.preventDefault();
            closeDrawer();
          }
        }}
      >
        <div ref={scrollerRef} className="Drawer-scroller">
          <nav ref={sheetRef} aria-label="Mobile" className="Drawer-sheet p-5">
            <div className="flex items-center justify-between border-b border-white/15 pb-4">
              <BrandLogo variant="compact" href="/" />
              <button
                type="button"
                onClick={closeDrawer}
                autoFocus
                aria-label="Close navigation menu"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-gold/30 text-ivory-light hover:bg-white/10"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="py-5 space-y-6 overflow-y-auto">
              <ul className="space-y-1">
                {NAV_LINKS.map((item) => {
                  const active =
                    pathname === item.href ||
                    (item.href !== "/" && pathname.startsWith(item.href));
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={closeDrawer}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex items-center rounded-lg px-3 py-3 text-base font-medium transition-colors",
                          active
                            ? "bg-white/12 text-gold-light"
                            : "text-ivory-light/90 hover:bg-white/8"
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="border-t border-white/15 pt-4">
                <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-widest text-gold-light/80">
                  Fragrance Collections
                </p>
                <ul className="space-y-1">
                  {categories.map((cat) => (
                    <li key={cat.id}>
                      <Link
                        href={`/categories/${cat.slug}`}
                        onClick={closeDrawer}
                        className="block rounded-lg px-3 py-2.5 text-sm text-ivory-light/85 hover:bg-white/10"
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="border-t border-white/15 pt-4 space-y-2.5">
              <Link
                href="/wholesale"
                onClick={closeDrawer}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-terracotta px-4 py-3 text-sm font-semibold text-white"
              >
                <Building2 className="h-4 w-4" aria-hidden="true" />
                Wholesale Inquiry
              </Link>
              <Link
                href="/api/catalogue/pdf"
                onClick={closeDrawer}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-gold/40 px-4 py-2.5 text-xs font-semibold text-gold-light"
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                Download Catalogue PDF
              </Link>
            </div>
          </nav>
        </div>
      </dialog>
    </>
  );
}
