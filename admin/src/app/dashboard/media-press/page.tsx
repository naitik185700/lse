"use client";

import React, { useState, useEffect } from "react";
import { Plus, Trash2, Newspaper } from "lucide-react";
import type { MediaPressItem } from "@shared/types/domain";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";

export default function MediaPressCmsPage() {
  const toast = useToast();
  const [items, setItems] = useState<MediaPressItem[]>([]);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({
    title: "",
    publication: "",
    url: "",
    publishedDate: new Date().toISOString().slice(0, 10),
    excerpt: "",
  });

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/admin/cms");
      const data = await res.json();
      if (active && res.ok) setItems(data.cms?.mediaPress || []);
    })();
    return () => {
      active = false;
    };
  }, []);

  const persist = async (next: MediaPressItem[]) => {
    const res = await fetch("/api/admin/cms", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "mediaPress", data: next }),
    });
    if (res.ok) {
      setItems(next);
      toast.success("Media & Press updated.");
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await persist([{ id: `press-${Date.now()}`, ...draft, featured: true }, ...items]);
    setOpen(false);
    setDraft({ title: "", publication: "", url: "", publishedDate: new Date().toISOString().slice(0, 10), excerpt: "" });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Media & Press Mentions</h1>
          <p className="text-sm text-slate-500">Manage external publications, legal features, and press citations.</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Add Press Mention</span>
        </button>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <Newspaper className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-[11px] font-semibold uppercase text-emerald-700">{item.publication} • {item.publishedDate}</p>
                <h2 className="text-sm font-bold text-slate-900 mt-0.5">{item.title}</h2>
                <p className="text-xs text-slate-600 mt-1">{item.excerpt}</p>
              </div>
            </div>
            <button type="button" onClick={() => void persist(items.filter((i) => i.id !== item.id))} className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer" aria-label="Delete press item">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Press Feature">
        <form onSubmit={handleAdd} className="space-y-4">
          <input required placeholder="Headline" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Publication" value={draft.publication} onChange={(e) => setDraft({ ...draft, publication: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <input type="date" value={draft.publishedDate} onChange={(e) => setDraft({ ...draft, publishedDate: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <input required placeholder="Article URL" value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <textarea rows={3} placeholder="Summary excerpt..." value={draft.excerpt} onChange={(e) => setDraft({ ...draft, excerpt: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">Save Mention</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
