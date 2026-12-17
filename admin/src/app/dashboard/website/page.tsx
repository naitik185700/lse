"use client";

import React, { useState, useEffect } from "react";
import { Save, Globe, Loader2, RefreshCw } from "lucide-react";
import type { WebsiteCmsData } from "@shared/types/domain";
import { useToast } from "@/components/ui/ToastProvider";

type WebsiteTab = "branding" | "homepage" | "navigation" | "footer" | "calculator";

export default function WebsiteCmsPage() {
  const toast = useToast();
  const [tab, setTab] = useState<WebsiteTab>("branding");
  const [cms, setCms] = useState<WebsiteCmsData | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/admin/cms");
      const data = await res.json();
      if (active && res.ok) setCms(data.cms);
    })();
    return () => {
      active = false;
    };
  }, []);

  const saveSection = async (section: keyof WebsiteCmsData, data: unknown) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, data }),
      });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || "Save failed");
      setCms(out.cms);
      toast.success(
        out.revalidation?.revalidated
          ? "Saved & public website cache revalidated!"
          : "Saved to shared CMS store."
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (!cms) {
    return (
      <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
        <span>Loading Website CMS...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Website CMS & Live Cache Control
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Changes update shared persistence and trigger on-demand ISR revalidation on the public site.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
          <RefreshCw className="w-3.5 h-3.5 text-emerald-600" />
          <span>Last published: {new Date(cms.lastPublishedAt).toLocaleString()}</span>
        </span>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(
          [
            ["branding", "Branding & Contact"],
            ["homepage", "Homepage Hero & Sections"],
            ["navigation", "Navigation Links"],
            ["footer", "Footer & Disclaimer"],
            ["calculator", "Calculator Defaults"],
          ] as Array<[WebsiteTab, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              tab === key
                ? "bg-emerald-700 text-white shadow-xs"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === "branding" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="cms-brand-name" className="block text-xs font-semibold text-slate-700 mb-1">
                Site Brand Name
              </label>
              <input
                id="cms-brand-name"
                value={cms.siteConfig.name}
                onChange={(e) =>
                  setCms({ ...cms, siteConfig: { ...cms.siteConfig, name: e.target.value } })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cms-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                Helpline Display Phone
              </label>
              <input
                id="cms-phone"
                value={cms.siteConfig.phone}
                onChange={(e) =>
                  setCms({ ...cms, siteConfig: { ...cms.siteConfig, phone: e.target.value } })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cms-email" className="block text-xs font-semibold text-slate-700 mb-1">
                Support Email
              </label>
              <input
                id="cms-email"
                value={cms.siteConfig.email}
                onChange={(e) =>
                  setCms({ ...cms, siteConfig: { ...cms.siteConfig, email: e.target.value } })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cms-loc" className="block text-xs font-semibold text-slate-700 mb-1">
                Office Location Label
              </label>
              <input
                id="cms-loc"
                value={cms.siteConfig.location}
                onChange={(e) =>
                  setCms({ ...cms, siteConfig: { ...cms.siteConfig, location: e.target.value } })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="cms-addr" className="block text-xs font-semibold text-slate-700 mb-1">
                Full Office Address
              </label>
              <input
                id="cms-addr"
                value={cms.siteConfig.address}
                onChange={(e) =>
                  setCms({ ...cms, siteConfig: { ...cms.siteConfig, address: e.target.value } })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => void saveSection("siteConfig", cms.siteConfig)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save & Revalidate Branding</span>
          </button>
        </div>
      )}

      {tab === "homepage" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Section Visibility & Copy</h2>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
              {(
                [
                  ["heroEnabled", "Hero Slider"],
                  ["aboutEnabled", "About Us"],
                  ["calculatorEnabled", "Calculator"],
                  ["servicesEnabled", "Services Grid"],
                  ["guideEnabled", "Legal Guide"],
                  ["journeyEnabled", "5-Step Journey"],
                  ["statsEnabled", "Trust Stats"],
                  ["testimonialsEnabled", "Testimonials"],
                  ["faqEnabled", "FAQ Preview"],
                  ["ctaEnabled", "Bottom CTA"],
                ] as const
              ).map(([field, label]) => (
                <label
                  key={field}
                  className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(cms.homepageSectionConfig[field])}
                    onChange={(e) =>
                      setCms({
                        ...cms,
                        homepageSectionConfig: {
                          ...cms.homepageSectionConfig,
                          [field]: e.target.checked,
                        },
                      })
                    }
                  />
                  <span className="font-medium">{label}</span>
                </label>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label htmlFor="hp-about-title" className="block text-xs font-semibold text-slate-700 mb-1">
                  About Section Heading
                </label>
                <input
                  id="hp-about-title"
                  value={cms.homepageSectionConfig.aboutTitle}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      homepageSectionConfig: {
                        ...cms.homepageSectionConfig,
                        aboutTitle: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="hp-cta-title" className="block text-xs font-semibold text-slate-700 mb-1">
                  Consultation CTA Heading
                </label>
                <input
                  id="hp-cta-title"
                  value={cms.homepageSectionConfig.ctaTitle}
                  onChange={(e) =>
                    setCms({
                      ...cms,
                      homepageSectionConfig: {
                        ...cms.homepageSectionConfig,
                        ctaTitle: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={() => void saveSection("homepageSectionConfig", cms.homepageSectionConfig)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Homepage Sections</span>
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Hero Slider Headlines</h2>
            <div className="space-y-3">
              {cms.heroSlides.map((slide, idx) => (
                <div key={slide.id || idx} className="p-4 rounded-xl border border-slate-200 bg-slate-50 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    value={slide.title}
                    aria-label={`Hero slide ${idx + 1} title`}
                    onChange={(e) => {
                      const next = [...cms.heroSlides];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setCms({ ...cms, heroSlides: next });
                    }}
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <input
                    value={slide.subtitle}
                    aria-label={`Hero slide ${idx + 1} subtitle`}
                    onChange={(e) => {
                      const next = [...cms.heroSlides];
                      next[idx] = { ...next[idx], subtitle: e.target.value };
                      setCms({ ...cms, heroSlides: next });
                    }}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                </div>
              ))}
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => void saveSection("heroSlides", cms.heroSlides)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
            >
              <Globe className="w-4 h-4 text-emerald-400" />
              <span>Save Hero Slides & Revalidate</span>
            </button>
          </div>
        </div>
      )}

      {tab === "navigation" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Top Navbar Items</h2>
          <div className="space-y-2.5">
            {cms.navigation.map((nav, idx) => (
              <div key={nav.id} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center p-3 rounded-xl bg-slate-50 border border-slate-200">
                <input
                  value={nav.label}
                  onChange={(e) => {
                    const next = [...cms.navigation];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setCms({ ...cms, navigation: next });
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <input
                  value={nav.href}
                  onChange={(e) => {
                    const next = [...cms.navigation];
                    next[idx] = { ...next[idx], href: e.target.value };
                    setCms({ ...cms, navigation: next });
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-mono"
                />
                <input
                  type="number"
                  value={nav.order}
                  onChange={(e) => {
                    const next = [...cms.navigation];
                    next[idx] = { ...next[idx], order: Number(e.target.value) };
                    setCms({ ...cms, navigation: next });
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                />
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={nav.visible}
                    onChange={(e) => {
                      const next = [...cms.navigation];
                      next[idx] = { ...next[idx], visible: e.target.checked };
                      setCms({ ...cms, navigation: next });
                    }}
                  />
                  <span>Visible</span>
                </label>
              </div>
            ))}
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => void saveSection("navigation", cms.navigation)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Navigation & Revalidate</span>
          </button>
        </div>
      )}

      {tab === "footer" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div>
            <label htmlFor="ft-about" className="block text-xs font-semibold text-slate-700 mb-1">
              Footer Brand Summary
            </label>
            <textarea
              id="ft-about"
              rows={3}
              value={cms.footer.aboutText}
              onChange={(e) =>
                setCms({ ...cms, footer: { ...cms.footer, aboutText: e.target.value } })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ft-disc" className="block text-xs font-semibold text-slate-700 mb-1">
              Legal Disclaimer Text
            </label>
            <textarea
              id="ft-disc"
              rows={3}
              value={cms.footer.disclaimerText}
              onChange={(e) =>
                setCms({ ...cms, footer: { ...cms.footer, disclaimerText: e.target.value } })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ft-copy" className="block text-xs font-semibold text-slate-700 mb-1">
              Copyright Line
            </label>
            <input
              id="ft-copy"
              value={cms.footer.copyrightText}
              onChange={(e) =>
                setCms({ ...cms, footer: { ...cms.footer, copyrightText: e.target.value } })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => void saveSection("footer", cms.footer)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Footer & Revalidate</span>
          </button>
        </div>
      )}

      {tab === "calculator" && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="cd-cc" className="block text-xs font-semibold text-slate-700 mb-1">
                Default Credit Card Debt (₹)
              </label>
              <input
                id="cd-cc"
                type="number"
                value={cms.calculatorDefaults.defaultCcDebt}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    calculatorDefaults: {
                      ...cms.calculatorDefaults,
                      defaultCcDebt: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cd-pl" className="block text-xs font-semibold text-slate-700 mb-1">
                Default Personal Loan Debt (₹)
              </label>
              <input
                id="cd-pl"
                type="number"
                value={cms.calculatorDefaults.defaultPlDebt}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    calculatorDefaults: {
                      ...cms.calculatorDefaults,
                      defaultPlDebt: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="cd-waiver" className="block text-xs font-semibold text-slate-700 mb-1">
                Avg Waiver Ratio (0.1 - 0.85)
              </label>
              <input
                id="cd-waiver"
                type="number"
                step="0.05"
                min="0.1"
                max="0.85"
                value={cms.calculatorDefaults.waiverRate}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    calculatorDefaults: {
                      ...cms.calculatorDefaults,
                      waiverRate: Number(e.target.value),
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="cd-head" className="block text-xs font-semibold text-slate-700 mb-1">
                Calculator Heading
              </label>
              <input
                id="cd-head"
                value={cms.calculatorDefaults.heading}
                onChange={(e) =>
                  setCms({
                    ...cms,
                    calculatorDefaults: {
                      ...cms.calculatorDefaults,
                      heading: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => void saveSection("calculatorDefaults", cms.calculatorDefaults)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Calculator Defaults & Revalidate</span>
          </button>
        </div>
      )}
    </div>
  );
}
