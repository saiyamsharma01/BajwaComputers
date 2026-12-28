"use client";

import { CheckCircle2, Loader2, Upload } from "lucide-react";
import { useState } from "react";
import type { SiteSettings } from "@/types/db";

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [settings, setSettings] = useState<SiteSettings>(initial);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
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

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl text-primary">Site Settings</h1>
        <p className="mt-1 text-sm text-slate-600">
          Update branding, logo, colours, contact details, social links, and page copy.
          Zero code changes required.
        </p>
      </div>

      {/* Brand & Logos */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-ink">Brand Identity</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ink">Institute Name</label>
            <input
              type="text"
              required
              value={settings.brand_name}
              onChange={(e) => setSettings((s) => ({ ...s, brand_name: e.target.value }))}
              className="min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ink">Canonical Domain URL</label>
            <input
              type="url"
              value={settings.domain_url}
              onChange={(e) => setSettings((s) => ({ ...s, domain_url: e.target.value }))}
              className="min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-sm font-medium text-ink">Tagline</label>
            <input
              type="text"
              value={settings.tagline}
              onChange={(e) => setSettings((s) => ({ ...s, tagline: e.target.value }))}
              className="min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          {(["logo_url", "logo_dark_url"] as const).map((field) => (
            <div key={field} className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-ink">
                {field === "logo_url" ? "Primary Logo URL" : "Footer / Light Logo URL"}
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={settings[field] || ""}
                  onChange={(e) => setSettings((s) => ({ ...s, [field]: e.target.value || null }))}
                  placeholder="Upload or paste URL"
                  className="min-h-[42px] flex-1 rounded-lg border border-slate-300 px-3 text-sm"
                />
                <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-surface px-3 text-xs font-semibold text-primary">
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
                    onChange={(e) => uploadLogo(field, e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Theme Colours */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-ink">Brand Colours</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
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
              <label className="text-sm font-medium text-ink">{label}</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={settings.theme_colors[key] || "#0f2a47"}
                  onChange={(e) =>
                    setSettings((s) => ({
                      ...s,
                      theme_colors: { ...s.theme_colors, [key]: e.target.value },
                    }))
                  }
                  className="h-10 w-12 cursor-pointer rounded border border-slate-300"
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
                  className="min-h-[40px] flex-1 rounded-lg border border-slate-300 px-2.5 font-mono text-xs"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Contact & Map */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-ink">Contact, Map &amp; Socials</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ink">Phone</label>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => setSettings((s) => ({ ...s, phone: e.target.value }))}
              className="min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ink">WhatsApp (digits w/ country code)</label>
            <input
              type="text"
              value={settings.whatsapp}
              onChange={(e) => setSettings((s) => ({ ...s, whatsapp: e.target.value }))}
              className="min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ink">Email</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => setSettings((s) => ({ ...s, email: e.target.value }))}
              className="min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ink">Working Hours</label>
            <input
              type="text"
              value={settings.working_hours}
              onChange={(e) => setSettings((s) => ({ ...s, working_hours: e.target.value }))}
              className="min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-sm font-medium text-ink">Address</label>
            <textarea
              rows={2}
              value={settings.address}
              onChange={(e) => setSettings((s) => ({ ...s, address: e.target.value }))}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-sm font-medium text-ink">Google Map Embed URL</label>
            <input
              type="url"
              value={settings.map_embed_url}
              onChange={(e) => setSettings((s) => ({ ...s, map_embed_url: e.target.value }))}
              className="min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm"
            />
          </div>
          {(["facebook", "instagram", "youtube", "linkedin", "x"] as const).map((net) => (
            <div key={net} className="flex flex-col gap-1.5">
              <label className="text-sm font-medium capitalize text-ink">{net} URL</label>
              <input
                type="url"
                placeholder="Leave blank to hide icon"
                value={settings.socials?.[net] || ""}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    socials: { ...s.socials, [net]: e.target.value },
                  }))
                }
                className="min-h-[42px] rounded-lg border border-slate-300 px-3 text-sm"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Page Copy */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-ink">About &amp; Home Copy</h2>
        <div className="mt-4 grid gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ink">Home About Body</label>
            <textarea
              rows={3}
              value={settings.home_content?.about_body || ""}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  home_content: { ...s.home_content, about_body: e.target.value },
                }))
              }
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ink">About Page Story</label>
            <textarea
              rows={3}
              value={settings.about_content?.story_body || ""}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  about_content: { ...s.about_content, story_body: e.target.value },
                }))
              }
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ink">About Page Mission</label>
            <textarea
              rows={3}
              value={settings.about_content?.mission_body || ""}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  about_content: { ...s.about_content, mission_body: e.target.value },
                }))
              }
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {status && (
        <div role="status" className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          <span>{status}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
      >
        {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        <span>Save Site Settings</span>
      </button>
    </form>
  );
}
