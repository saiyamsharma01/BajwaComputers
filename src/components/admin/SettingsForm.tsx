"use client";

import { CheckCircle2, Loader2, Upload } from "lucide-react";
import { useState } from "react";
import { ImageFrameModal } from "@/components/admin/ImageFrameModal";
import { FRAME_PRESETS } from "@/lib/media/frame-presets";
import type { SiteSettings } from "@/types/db";

type SettingsTab = "brand" | "contact" | "home" | "about_seo";

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [settings, setSettings] = useState<SiteSettings>(initial);
  const [tab, setTab] = useState<SettingsTab>("brand");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [logoFrame, setLogoFrame] = useState<{
    field: "logo_url" | "logo_dark_url" | "favicon_url";
    file: File;
  } | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function uploadLogo(
    field: "logo_url" | "logo_dark_url" | "favicon_url",
    file: File | null
  ) {
    if (!file) return;
    setUploading(field);
    setError(null);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("bucket", "public-media");
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok) {
        setError(json.error || "Upload failed");
        return;
      }
      setSettings((s) => ({ ...s, [field]: json.url || null }));
    } finally {
      setUploading(null);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const json = (await res.json()) as { settings?: SiteSettings; error?: string };
      if (!res.ok) {
        setError(json.error || "Could not save settings.");
        return;
      }
      if (json.settings) setSettings(json.settings);
      setStatus("Site settings saved! Refresh public pages to see live updates.");
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  }

  const tabs: { key: SettingsTab; label: string }[] = [
    { key: "brand", label: "Brand & Theme" },
    { key: "contact", label: "Contact & Socials" },
    { key: "home", label: "Homepage Copy" },
    { key: "about_seo", label: "About, Footer & SEO" },
  ];

  const inputCls =
    "min-h-[42px] border border-rule bg-paper-soft px-3 text-sm text-ink transition-colors focus:border-cobalt focus:bg-white focus:outline-none";
  const areaCls =
    "border border-rule bg-paper-soft px-3 py-2 text-sm text-ink transition-colors focus:border-cobalt focus:bg-white focus:outline-none";
  const labelCls = "mono-index text-[10px] uppercase text-ink";

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-5">
        <div>
          <span className="mono-index text-[10px] uppercase text-accent">
            Global Configuration
          </span>
          <h1 className="font-display mt-1 text-4xl text-primary">Site Settings</h1>
          <p className="mt-1 text-sm text-muted">
            Change brand name, logos, colours, contact details, socials, and page copy with zero code edits.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="tap-press inline-flex min-h-[44px] items-center gap-2 bg-primary px-6 text-xs font-semibold uppercase tracking-widest text-white hover:bg-cobalt disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          <span>{saving ? "Saving..." : "Save Settings"}</span>
        </button>
      </div>

      {/* Section Tabs */}
      <div
        role="tablist"
        aria-label="Settings sections"
        className="flex flex-wrap gap-1.5 border-b border-rule pb-4"
      >
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={`mono-index min-h-[40px] px-4 text-[11px] uppercase transition-colors ${
              tab === t.key
                ? "bg-primary text-white"
                : "border border-rule bg-white text-ink hover:border-cobalt"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Brand & Theme */}
      {tab === "brand" && (
        <div className="space-y-6">
          <section className="border border-rule bg-white p-6">
            <h2 className="font-display text-2xl text-primary">Brand Identity</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label className={labelCls}>Institute Name</label>
                <input
                  type="text"
                  required
                  value={settings.brand_name}
                  onChange={(e) => setSettings((s) => ({ ...s, brand_name: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className={labelCls}>Canonical Domain URL</label>
                <input
                  type="url"
                  value={settings.domain_url}
                  onChange={(e) => setSettings((s) => ({ ...s, domain_url: e.target.value }))}
                  className={inputCls}
                />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label className={labelCls}>Tagline</label>
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) => setSettings((s) => ({ ...s, tagline: e.target.value }))}
                  className={inputCls}
                />
              </div>
              {(["logo_url", "logo_dark_url"] as const).map((field) => (
                <div key={field} className="flex flex-col gap-2 border border-rule bg-paper-soft p-4">
                  <label className={labelCls}>
                    {field === "logo_url" ? "Primary Logo" : "Footer / Light Logo"}
                  </label>
                  {settings[field] && (
                    <div
                      className={`flex h-20 items-center justify-center border border-rule p-2 ${
                        field === "logo_dark_url" ? "bg-primary" : "bg-white"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={settings[field]!}
                        alt="Logo preview"
                        className="max-h-14 w-auto object-contain"
                      />
                    </div>
                  )}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={settings[field] || ""}
                      onChange={(e) => setSettings((s) => ({ ...s, [field]: e.target.value || null }))}
                      placeholder="/images/logo.png or https://..."
                      className={`${inputCls} flex-1 bg-white`}
                    />
                    <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 border border-primary/30 bg-white px-3.5 text-xs font-semibold text-primary hover:bg-primary hover:text-white">
                      {uploading === field ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      <span>Upload</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="visually-hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) setLogoFrame({ field, file: f });
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="border border-rule bg-white p-6">
            <h2 className="font-display text-2xl text-primary">Brand Colour System</h2>
            <div className="mt-4 flex h-10 overflow-hidden border border-rule">
              {(["primary", "primary_hover", "accent", "accent_hover", "surface", "ink"] as const).map(
                (key) => (
                  <div
                    key={key}
                    className="flex-1"
                    style={{ backgroundColor: settings.theme_colors[key] || "#06182a" }}
                    title={`${key}: ${settings.theme_colors[key]}`}
                  />
                )
              )}
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {(
                [
                  ["primary", "Primary"],
                  ["primary_hover", "Primary Hover"],
                  ["accent", "Accent"],
                  ["accent_hover", "Accent Hover"],
                  ["surface", "Surface"],
                  ["ink", "Body Ink"],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className="flex flex-col gap-1.5">
                  <label className={labelCls}>{label}</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={settings.theme_colors[key] || "#06182a"}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          theme_colors: { ...s.theme_colors, [key]: e.target.value },
                        }))
                      }
                      className="h-10 w-12 cursor-pointer border border-rule bg-white"
                    />
                    <input
                      type="text"
                      value={settings.theme_colors[key] || ""}
                      onChange={(e) =>
                        setSettings((s) => ({
                          ...s,
                          theme_colors: { ...s.theme_colors, [key]: e.target.value },
                        }))
                      }
                      className="min-h-[40px] flex-1 border border-rule bg-paper-soft px-2.5 font-mono text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab 2: Contact & Socials */}
      {tab === "contact" && (
        <section className="border border-rule bg-white p-6">
          <h2 className="font-display text-2xl text-primary">Contact, Map &amp; Social Links</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Phone</label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) => setSettings((s) => ({ ...s, phone: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>WhatsApp (country code + digits)</label>
              <input
                type="text"
                value={settings.whatsapp}
                onChange={(e) => setSettings((s) => ({ ...s, whatsapp: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Email</label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings((s) => ({ ...s, email: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>Working Hours</label>
              <input
                type="text"
                value={settings.working_hours}
                onChange={(e) => setSettings((s) => ({ ...s, working_hours: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className={labelCls}>Address</label>
              <textarea
                rows={2}
                value={settings.address}
                onChange={(e) => setSettings((s) => ({ ...s, address: e.target.value }))}
                className={areaCls}
              />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className={labelCls}>Google Map Embed URL</label>
              <input
                type="url"
                value={settings.map_embed_url}
                onChange={(e) => setSettings((s) => ({ ...s, map_embed_url: e.target.value }))}
                className={inputCls}
              />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className={labelCls}>Google Map Directions Link</label>
              <input
                type="url"
                value={settings.map_link_url}
                onChange={(e) => setSettings((s) => ({ ...s, map_link_url: e.target.value }))}
                className={inputCls}
              />
            </div>
            {(["facebook", "instagram", "youtube", "linkedin", "x"] as const).map((net) => (
              <div key={net} className="flex flex-col gap-1.5">
                <label className={labelCls}>{net} URL</label>
                <input
                  type="url"
                  placeholder="Leave blank to hide link"
                  value={settings.socials?.[net] || ""}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      socials: { ...s.socials, [net]: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tab 3: Homepage Copy */}
      {tab === "home" && (
        <section className="border border-rule bg-white p-6">
          <h2 className="font-display text-2xl text-primary">Homepage Sections Copy</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {(
              [
                ["about_heading", "About Heading"],
                ["courses_heading", "Courses Heading"],
                ["why_heading", "Why Choose Us Heading"],
                ["projects_heading", "Services Heading"],
                ["reviews_heading", "Reviews Heading"],
                ["gallery_heading", "Gallery Heading"],
                ["contact_strip_heading", "Bottom CTA Heading"],
              ] as const
            ).map(([key, label]) => (
              <div key={key} className="flex flex-col gap-1.5">
                <label className={labelCls}>{label}</label>
                <input
                  type="text"
                  value={settings.home_content?.[key] || ""}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      home_content: { ...s.home_content, [key]: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
            ))}
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className={labelCls}>Home About Paragraph</label>
              <textarea
                rows={3}
                value={settings.home_content?.about_body || ""}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    home_content: { ...s.home_content, about_body: e.target.value },
                  }))
                }
                className={areaCls}
              />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className={labelCls}>Services Subtitle</label>
              <textarea
                rows={2}
                value={settings.home_content?.projects_subtitle || ""}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    home_content: { ...s.home_content, projects_subtitle: e.target.value },
                  }))
                }
                className={areaCls}
              />
            </div>
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className={labelCls}>Bottom CTA Description</label>
              <textarea
                rows={2}
                value={settings.home_content?.contact_strip_body || ""}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    home_content: { ...s.home_content, contact_strip_body: e.target.value },
                  }))
                }
                className={areaCls}
              />
            </div>
          </div>
        </section>
      )}

      {/* Tab 4: About, Footer & SEO */}
      {tab === "about_seo" && (
        <div className="space-y-6">
          <section className="border border-rule bg-white p-6">
            <h2 className="font-display text-2xl text-primary">About Page Content</h2>
            <div className="mt-5 grid gap-4">
              <div className="flex flex-col gap-1.5">
                <label className={labelCls}>About Hero Title</label>
                <input
                  type="text"
                  value={settings.about_content?.hero_title || ""}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      about_content: { ...s.about_content, hero_title: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className={labelCls}>Our Story</label>
                <textarea
                  rows={3}
                  value={settings.about_content?.story_body || ""}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      about_content: { ...s.about_content, story_body: e.target.value },
                    }))
                  }
                  className={areaCls}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className={labelCls}>Mission &amp; Teaching Approach</label>
                <textarea
                  rows={3}
                  value={settings.about_content?.mission_body || ""}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      about_content: { ...s.about_content, mission_body: e.target.value },
                    }))
                  }
                  className={areaCls}
                />
              </div>
            </div>
          </section>

          <section className="border border-rule bg-white p-6">
            <h2 className="font-display text-2xl text-primary">Footer &amp; SEO Defaults</h2>
            <div className="mt-5 grid gap-4">
              <div className="flex flex-col gap-1.5">
                <label className={labelCls}>Footer Summary</label>
                <textarea
                  rows={2}
                  value={settings.footer_content?.summary || ""}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      footer_content: { ...s.footer_content, summary: e.target.value },
                    }))
                  }
                  className={areaCls}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className={labelCls}>Copyright Text</label>
                <input
                  type="text"
                  value={settings.footer_content?.copyright || ""}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      footer_content: { ...s.footer_content, copyright: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label className={labelCls}>Default Meta Description (SEO)</label>
                <textarea
                  rows={3}
                  value={settings.seo_defaults?.default_description || ""}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      seo_defaults: {
                        ...s.seo_defaults,
                        default_description: e.target.value,
                      },
                    }))
                  }
                  className={areaCls}
                />
              </div>
            </div>
          </section>
        </div>
      )}

      {error && (
        <div role="alert" className="border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}
      {status && (
        <div role="status" className="flex items-center gap-2 border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>{status}</span>
        </div>
      )}

      {logoFrame && (
        <ImageFrameModal
          sourceFile={logoFrame.file}
          preset={FRAME_PRESETS.brand_logo}
          title={
            logoFrame.field === "logo_url" ? "Frame Primary Logo" : "Frame Footer Logo"
          }
          onCancel={() => setLogoFrame(null)}
          onConfirm={async (framed) => {
            await uploadLogo(logoFrame.field, framed);
            setLogoFrame(null);
          }}
        />
      )}
    </form>
  );
}
