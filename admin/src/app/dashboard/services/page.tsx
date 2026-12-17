"use client";

import React, { useState, useEffect } from "react";
import { Pencil, Plus, Loader2 } from "lucide-react";
import type { ServiceDetail } from "@shared/types/domain";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";

export default function ServicesCmsPage() {
  const toast = useToast();
  const [services, setServices] = useState<ServiceDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ServiceDetail | null>(null);
  const [isNew, setIsNew] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/admin/cms");
      const data = await res.json();
      if (active) {
        if (res.ok) setServices(data.cms?.services || []);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const saveAll = async (nextServices: ServiceDetail[], revalPath?: string) => {
    const res = await fetch("/api/admin/cms", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        section: "services",
        data: nextServices,
        revalidationPaths: revalPath ? ["/services", revalPath] : ["/services"],
      }),
    });
    const out = await res.json();
    if (res.ok) {
      setServices(out.cms.services);
      toast.success(
        out.revalidation?.revalidated
          ? "Service saved & public site revalidated!"
          : "Service saved to shared store."
      );
      setEditing(null);
    } else {
      toast.error(out.error || "Save failed");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const next = isNew
      ? [{ ...editing, updatedAt: new Date().toISOString() }, ...services]
      : services.map((s) =>
          s.slug === editing.slug ? { ...editing, updatedAt: new Date().toISOString() } : s
        );
    await saveAll(next, `/services/${editing.slug}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Services CMS</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage all settlement service landing pages, SEO metadata, and active status.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsNew(true);
            setEditing({
              slug: "",
              legacyUrl: "",
              title: "",
              h1: "",
              image: "/images/services/comprehensive-loan-settlement-services.jpeg",
              metaTitle: "",
              metaDescription: "",
              keywords: "",
              active: true,
              sections: [
                {
                  heading: "Overview",
                  paragraphs: ["Structured legal debt resolution support."],
                  items: ["RBI Fair Practice Compliance"],
                },
              ],
            });
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {loading ? (
        <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-500 bg-white rounded-2xl border">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
          <span>Loading services...</span>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Meta Description</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {services.map((svc) => (
                <tr key={svc.slug} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-semibold text-slate-900">{svc.title}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{svc.slug}</td>
                  <td className="px-4 py-3 text-xs text-slate-600 max-w-xs truncate">
                    {svc.metaDescription || <span className="text-amber-600">Missing</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        svc.active !== false
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {svc.active !== false ? "ACTIVE" : "HIDDEN"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNew(false);
                        setEditing(svc);
                      }}
                      className="p-1.5 rounded-lg text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                      aria-label={`Edit ${svc.title}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={isNew ? "Add Service Page" : `Edit ${editing?.title}`}
      >
        {editing && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="svc-title" className="block text-xs font-semibold text-slate-700 mb-1">
                  Title *
                </label>
                <input
                  id="svc-title"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="svc-slug" className="block text-xs font-semibold text-slate-700 mb-1">
                  Slug *
                </label>
                <input
                  id="svc-slug"
                  required
                  disabled={!isNew}
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono disabled:bg-slate-100"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="svc-h1" className="block text-xs font-semibold text-slate-700 mb-1">
                  H1 Headline
                </label>
                <input
                  id="svc-h1"
                  value={editing.h1}
                  onChange={(e) => setEditing({ ...editing, h1: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="svc-mtitle" className="block text-xs font-semibold text-slate-700 mb-1">
                  SEO Meta Title
                </label>
                <input
                  id="svc-mtitle"
                  value={editing.metaTitle}
                  onChange={(e) => setEditing({ ...editing, metaTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="svc-mdesc" className="block text-xs font-semibold text-slate-700 mb-1">
                  SEO Meta Description
                </label>
                <textarea
                  id="svc-mdesc"
                  rows={2}
                  value={editing.metaDescription}
                  onChange={(e) => setEditing({ ...editing, metaDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <label className="sm:col-span-2 flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={editing.active !== false}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                />
                <span>Published & Active on Public Site</span>
              </label>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                Save & Revalidate
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
