"use client";

import React, { useState, useEffect } from "react";
import { Plus, Trash2, Star, Loader2 } from "lucide-react";
import type { Testimonial } from "@shared/types/domain";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";

export default function TestimonialsCmsPage() {
  const toast = useToast();
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Testimonial>({
    name: "",
    location: "",
    quote: "",
    featuredOnHome: false,
    rating: 5,
    status: "PUBLISHED",
  });

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/admin/cms");
      const data = await res.json();
      if (active) {
        if (res.ok) setItems(data.cms?.testimonials || []);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const persist = async (next: Testimonial[]) => {
    const res = await fetch("/api/admin/cms", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        section: "testimonials",
        data: next,
        revalidationPaths: ["/testimonials", "/"],
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setItems(data.cms.testimonials);
      toast.success("Testimonials updated & revalidated.");
    } else {
      toast.error(data.error || "Update failed");
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await persist([{ ...draft, id: `test-${Date.now()}` }, ...items]);
    setOpen(false);
    setDraft({
      name: "",
      location: "",
      quote: "",
      featuredOnHome: false,
      rating: 5,
      status: "PUBLISHED",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Testimonials CMS</h1>
          <p className="text-sm text-slate-500">Manage client reviews and homepage featured quotes.</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Testimonial</span>
        </button>
      </div>

      {loading ? (
        <div className="p-10 flex justify-center bg-white rounded-2xl border">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((t, idx) => (
            <div key={t.id || idx} className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">{t.name}</span>
                  <span className="inline-flex items-center gap-0.5 text-amber-500 text-xs font-semibold">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    {t.rating || 5}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{t.location}</p>
                <p className="text-xs text-slate-700 mt-2 italic">&ldquo;{t.quote}&rdquo;</p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => {
                    const next = items.map((it, i) =>
                      i === idx ? { ...it, featuredOnHome: !it.featuredOnHome } : it
                    );
                    void persist(next);
                  }}
                  className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                    t.featuredOnHome
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {t.featuredOnHome ? "Featured on Home" : "Feature on Home"}
                </button>
                <button
                  type="button"
                  onClick={() => void persist(items.filter((_, i) => i !== idx))}
                  className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                  aria-label="Delete testimonial"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add Client Testimonial">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input
              required
              placeholder="Client Name (e.g. Suresh R.)"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <input
              required
              placeholder="City (e.g. Delhi)"
              value={draft.location}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <textarea
            required
            rows={3}
            placeholder="Client testimonial quote..."
            value={draft.quote}
            onChange={(e) => setDraft({ ...draft, quote: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <label className="flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={Boolean(draft.featuredOnHome)}
              onChange={(e) => setDraft({ ...draft, featuredOnHome: e.target.checked })}
            />
            <span>Feature on Homepage</span>
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
              Publish Testimonial
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
