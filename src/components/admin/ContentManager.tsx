"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Save, Plus, Trash2, CheckCircle2 } from "lucide-react";
import type {
  HomepageSection,
  ManufacturingCapability,
  Testimonial,
} from "@/types/database";
import {
  deleteTestimonialAction,
  saveHomepageSectionAction,
  saveManufacturingCapabilityAction,
  saveSiteSettingAction,
  saveTestimonialAction,
} from "@/app/admin/content/actions";
import { cn } from "@/lib/utils";

interface ContentManagerProps {
  sections: HomepageSection[];
  capabilities: ManufacturingCapability[];
  testimonials: Testimonial[];
  settings: Record<string, Record<string, unknown>>;
}

type TabKey = "sections" | "manufacturing" | "testimonials" | "settings";

export function ContentManager({
  sections,
  capabilities,
  testimonials,
  settings,
}: ContentManagerProps) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("sections");

  const [sectionEdits, setSectionEdits] = useState<HomepageSection[]>(sections);
  const [capEdits, setCapEdits] =
    useState<ManufacturingCapability[]>(capabilities);

  const [contact, setContact] = useState<Record<string, string>>({
    brand_name: String(settings.business_contact?.brand_name ?? "Sundaram"),
    tagline: String(
      settings.business_contact?.tagline ?? "The beauty of devotion"
    ),
    phone: String(settings.business_contact?.phone ?? ""),
    whatsapp: String(settings.business_contact?.whatsapp ?? ""),
    email: String(settings.business_contact?.email ?? ""),
    address: String(settings.business_contact?.address ?? ""),
    city_state: String(settings.business_contact?.city_state ?? ""),
    business_hours: String(settings.business_contact?.business_hours ?? ""),
    map_embed_url: String(settings.business_contact?.map_embed_url ?? ""),
  });

  const [social, setSocial] = useState<Record<string, string>>({
    instagram: String(settings.social_links?.instagram ?? ""),
    facebook: String(settings.social_links?.facebook ?? ""),
    linkedin: String(settings.social_links?.linkedin ?? ""),
    youtube: String(settings.social_links?.youtube ?? ""),
  });

  const [seo, setSeo] = useState({
    site_title: String(settings.seo_defaults?.site_title ?? ""),
    site_description: String(settings.seo_defaults?.site_description ?? ""),
    keywords: Array.isArray(settings.seo_defaults?.keywords)
      ? (settings.seo_defaults.keywords as string[]).join(", ")
      : "",
  });

  const [newTestimonial, setNewTestimonial] = useState({
    author_name: "",
    business_name: "",
    role_title: "",
    location: "",
    quote: "",
    partner_type: "Retailer",
    is_approved: true,
  });

  async function saveSection(sec: HomepageSection) {
    const res = await saveHomepageSectionAction({
      section_key: sec.section_key,
      eyebrow: sec.eyebrow ?? "",
      title: sec.title,
      subtitle: sec.subtitle ?? "",
      body: sec.body ?? "",
      cta_primary_label: sec.cta_primary_label ?? "",
      cta_primary_href: sec.cta_primary_href ?? "",
      cta_secondary_label: sec.cta_secondary_label ?? "",
      cta_secondary_href: sec.cta_secondary_href ?? "",
      image_url: sec.image_url ?? "",
    });
    if (res.error) toast.error(res.error);
    else {
      toast.success(`Updated "${sec.section_key}" section.`);
      router.refresh();
    }
  }

  async function saveCap(cap: ManufacturingCapability) {
    const res = await saveManufacturingCapabilityAction({
      id: cap.id,
      section_key: cap.section_key,
      title: cap.title,
      subtitle: cap.subtitle ?? "",
      description: cap.description,
      metric_value: cap.metric_value ?? "",
      metric_label: cap.metric_label ?? "",
      image_url: cap.image_url ?? "",
      step_number: cap.step_number ?? 1,
    });
    if (res.error) toast.error(res.error);
    else {
      toast.success(`Saved manufacturing stage "${cap.title}".`);
      router.refresh();
    }
  }

  async function addTestimonial(e: React.FormEvent) {
    e.preventDefault();
    const res = await saveTestimonialAction(newTestimonial);
    if (res.error) toast.error(res.error);
    else {
      toast.success("Testimonial added.");
      setNewTestimonial({
        author_name: "",
        business_name: "",
        role_title: "",
        location: "",
        quote: "",
        partner_type: "Retailer",
        is_approved: true,
      });
      router.refresh();
    }
  }

  async function saveAllSettings(e: React.FormEvent) {
    e.preventDefault();
    const [r1, r2, r3] = await Promise.all([
      saveSiteSettingAction("business_contact", contact),
      saveSiteSettingAction("social_links", social),
      saveSiteSettingAction("seo_defaults", {
        site_title: seo.site_title,
        site_description: seo.site_description,
        keywords: seo.keywords
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      }),
    ]);

    if (r1.error || r2.error || r3.error) {
      toast.error(r1.error || r2.error || r3.error || "Failed to save settings.");
    } else {
      toast.success("Business contact, social links, and SEO defaults saved.");
      router.refresh();
    }
  }

  const tabs: { id: TabKey; label: string }[] = [
    { id: "sections", label: "Homepage, About & Wholesale Copy" },
    { id: "manufacturing", label: "Manufacturing Process" },
    { id: "testimonials", label: "Testimonials" },
    { id: "settings", label: "Contact, Social & SEO Settings" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-plum-deep">
          Content &amp; Site Settings
        </h1>
        <p className="text-sm text-muted">
          Manage all public copy, manufacturing metrics, approved testimonials,
          business contact details, social URLs, and SEO metadata.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "min-h-10 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition",
              tab === t.id
                ? "bg-plum text-ivory-light"
                : "border border-border-warm bg-white text-charcoal hover:border-gold"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Sections Tab */}
      {tab === "sections" && (
        <div className="space-y-6">
          {sectionEdits.map((sec, idx) => (
            <div
              key={sec.id}
              className="rounded-2xl border border-border-warm bg-white p-6 space-y-4 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-border-warm pb-3">
                <h2 className="font-serif text-2xl font-semibold text-plum-deep capitalize">
                  {sec.section_key.replace(/_/g, " ")}
                </h2>
                <button
                  type="button"
                  onClick={() => saveSection(sec)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-plum px-4 text-xs font-semibold text-ivory-light hover:bg-plum-deep"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  Save Section
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Eyebrow
                  </label>
                  <input
                    type="text"
                    value={sec.eyebrow ?? ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSectionEdits((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, eyebrow: val } : item
                        )
                      );
                    }}
                    className="w-full min-h-10 rounded-lg border border-border-warm px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    value={sec.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSectionEdits((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, title: val } : item
                        )
                      );
                    }}
                    className="w-full min-h-10 rounded-lg border border-border-warm px-3 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={sec.subtitle ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSectionEdits((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, subtitle: val } : item
                      )
                    );
                  }}
                  className="w-full min-h-10 rounded-lg border border-border-warm px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Body Copy
                </label>
                <textarea
                  rows={3}
                  value={sec.body ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSectionEdits((prev) =>
                      prev.map((item, i) =>
                        i === idx ? { ...item, body: val } : item
                      )
                    );
                  }}
                  className="w-full rounded-lg border border-border-warm p-3 text-sm"
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Primary CTA Label
                  </label>
                  <input
                    type="text"
                    value={sec.cta_primary_label ?? ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSectionEdits((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, cta_primary_label: val } : item
                        )
                      );
                    }}
                    className="w-full min-h-10 rounded-lg border border-border-warm px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Primary CTA URL
                  </label>
                  <input
                    type="text"
                    value={sec.cta_primary_href ?? ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSectionEdits((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, cta_primary_href: val } : item
                        )
                      );
                    }}
                    className="w-full min-h-10 rounded-lg border border-border-warm px-3 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Image Path / URL
                  </label>
                  <input
                    type="text"
                    value={sec.image_url ?? ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSectionEdits((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, image_url: val } : item
                        )
                      );
                    }}
                    className="w-full min-h-10 rounded-lg border border-border-warm px-3 text-sm font-mono"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Manufacturing Tab */}
      {tab === "manufacturing" && (
        <div className="space-y-5">
          {capEdits.map((cap, idx) => (
            <div
              key={cap.id}
              className="rounded-2xl border border-border-warm bg-white p-6 space-y-4 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-border-warm pb-3">
                <h2 className="font-serif text-2xl font-semibold text-plum-deep">
                  {cap.subtitle || `Step ${cap.step_number}`}: {cap.title}
                </h2>
                <button
                  type="button"
                  onClick={() => saveCap(cap)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-plum px-4 text-xs font-semibold text-ivory-light"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  Save Stage
                </button>
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <input
                  type="text"
                  placeholder="Title"
                  value={cap.title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCapEdits((prev) =>
                      prev.map((c, i) => (i === idx ? { ...c, title: val } : c))
                    );
                  }}
                  className="min-h-10 rounded-lg border border-border-warm px-3 text-sm"
                />
                <input
                  type="text"
                  placeholder="Metric Value (e.g. In-House)"
                  value={cap.metric_value ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCapEdits((prev) =>
                      prev.map((c, i) =>
                        i === idx ? { ...c, metric_value: val } : c
                      )
                    );
                  }}
                  className="min-h-10 rounded-lg border border-border-warm px-3 text-sm"
                />
                <input
                  type="text"
                  placeholder="Metric Label"
                  value={cap.metric_label ?? ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCapEdits((prev) =>
                      prev.map((c, i) =>
                        i === idx ? { ...c, metric_label: val } : c
                      )
                    );
                  }}
                  className="min-h-10 rounded-lg border border-border-warm px-3 text-sm"
                />
              </div>
              <textarea
                rows={2}
                value={cap.description}
                onChange={(e) => {
                  const val = e.target.value;
                  setCapEdits((prev) =>
                    prev.map((c, i) =>
                      i === idx ? { ...c, description: val } : c
                    )
                  );
                }}
                className="w-full rounded-lg border border-border-warm p-3 text-sm"
              />
            </div>
          ))}
        </div>
      )}

      {/* Testimonials Tab */}
      {tab === "testimonials" && (
        <div className="space-y-6">
          <form
            onSubmit={addTestimonial}
            className="rounded-2xl border border-border-warm bg-white p-6 space-y-4"
          >
            <h2 className="font-serif text-2xl font-semibold text-plum-deep">
              Add Verified Partner Testimonial
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                type="text"
                required
                placeholder="Author Name *"
                value={newTestimonial.author_name}
                onChange={(e) =>
                  setNewTestimonial((p) => ({
                    ...p,
                    author_name: e.target.value,
                  }))
                }
                className="min-h-10 rounded-lg border border-border-warm px-3 text-sm"
              />
              <input
                type="text"
                placeholder="Business Name"
                value={newTestimonial.business_name}
                onChange={(e) =>
                  setNewTestimonial((p) => ({
                    ...p,
                    business_name: e.target.value,
                  }))
                }
                className="min-h-10 rounded-lg border border-border-warm px-3 text-sm"
              />
              <input
                type="text"
                placeholder="Role (e.g. Distributor)"
                value={newTestimonial.role_title}
                onChange={(e) =>
                  setNewTestimonial((p) => ({
                    ...p,
                    role_title: e.target.value,
                  }))
                }
                className="min-h-10 rounded-lg border border-border-warm px-3 text-sm"
              />
              <input
                type="text"
                placeholder="City / Region"
                value={newTestimonial.location}
                onChange={(e) =>
                  setNewTestimonial((p) => ({ ...p, location: e.target.value }))
                }
                className="min-h-10 rounded-lg border border-border-warm px-3 text-sm"
              />
            </div>
            <textarea
              rows={2}
              required
              placeholder="Verified partner quote..."
              value={newTestimonial.quote}
              onChange={(e) =>
                setNewTestimonial((p) => ({ ...p, quote: e.target.value }))
              }
              className="w-full rounded-lg border border-border-warm p-3 text-sm"
            />
            <button
              type="submit"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-plum px-5 text-xs font-semibold text-ivory-light"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Testimonial
            </button>
          </form>

          <div className="grid gap-4 md:grid-cols-2">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl border border-border-warm bg-white p-5 space-y-3"
              >
                <p className="text-sm italic text-charcoal">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="flex items-center justify-between border-t border-border-warm pt-3 text-xs">
                  <div>
                    <p className="font-semibold text-plum-deep">
                      {t.author_name}
                    </p>
                    <p className="text-muted">
                      {[t.role_title, t.business_name, t.location]
                        .filter(Boolean)
                        .join(" • ")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await saveTestimonialAction({
                          id: t.id,
                          author_name: t.author_name,
                          business_name: t.business_name ?? "",
                          role_title: t.role_title ?? "",
                          location: t.location ?? "",
                          quote: t.quote,
                          partner_type: t.partner_type,
                          is_approved: !t.is_approved,
                        });
                        toast.success("Testimonial status updated.");
                        router.refresh();
                      }}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold",
                        t.is_approved
                          ? "bg-jade/12 text-jade"
                          : "bg-gray-100 text-gray-600"
                      )}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.is_approved ? "Approved" : "Pending"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteTestimonialAction(t.id);
                        toast.success("Testimonial deleted.");
                        router.refresh();
                      }}
                      aria-label={`Delete testimonial by ${t.author_name}`}
                      className="rounded-lg border border-red-200 p-1.5 text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Site Settings Tab */}
      {tab === "settings" && (
        <form
          onSubmit={saveAllSettings}
          className="rounded-2xl border border-border-warm bg-white p-6 space-y-6 shadow-xs"
        >
          <div className="space-y-4">
            <h2 className="font-serif text-2xl font-semibold text-plum-deep">
              Business Contact &amp; Location
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {Object.entries(contact).map(([k, v]) => (
                <div key={k} className={k === "address" || k === "map_embed_url" ? "sm:col-span-2" : ""}>
                  <label className="block text-xs font-semibold capitalize mb-1">
                    {k.replace(/_/g, " ")}
                  </label>
                  <input
                    type="text"
                    value={v}
                    onChange={(e) =>
                      setContact((p) => ({ ...p, [k]: e.target.value }))
                    }
                    className="w-full min-h-10 rounded-lg border border-border-warm px-3 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 border-t border-border-warm pt-5">
            <h2 className="font-serif text-2xl font-semibold text-plum-deep">
              Social Media URLs
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {Object.entries(social).map(([k, v]) => (
                <div key={k}>
                  <label className="block text-xs font-semibold capitalize mb-1">
                    {k}
                  </label>
                  <input
                    type="url"
                    placeholder={`https://${k}.com/...`}
                    value={v}
                    onChange={(e) =>
                      setSocial((p) => ({ ...p, [k]: e.target.value }))
                    }
                    className="w-full min-h-10 rounded-lg border border-border-warm px-3 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 border-t border-border-warm pt-5">
            <h2 className="font-serif text-2xl font-semibold text-plum-deep">
              Default SEO Metadata
            </h2>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Default Site Title
              </label>
              <input
                type="text"
                value={seo.site_title}
                onChange={(e) =>
                  setSeo((p) => ({ ...p, site_title: e.target.value }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Default Meta Description
              </label>
              <textarea
                rows={2}
                value={seo.site_description}
                onChange={(e) =>
                  setSeo((p) => ({ ...p, site_description: e.target.value }))
                }
                className="w-full rounded-lg border border-border-warm p-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                SEO Keywords (comma separated)
              </label>
              <input
                type="text"
                value={seo.keywords}
                onChange={(e) =>
                  setSeo((p) => ({ ...p, keywords: e.target.value }))
                }
                className="w-full min-h-10 rounded-lg border border-border-warm px-3 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-plum px-7 text-sm font-semibold text-ivory-light hover:bg-plum-deep"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            Save All Site Settings
          </button>
        </form>
      )}
    </div>
  );
}
