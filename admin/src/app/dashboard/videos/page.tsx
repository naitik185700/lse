"use client";

import React, { useState, useEffect } from "react";
import { Plus, Trash2, Video } from "lucide-react";
import type { VideoItem } from "@shared/types/domain";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";

export default function VideosCmsPage() {
  const toast = useToast();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ title: "", embedUrl: "", category: "Borrower Rights", duration: "05:00" });

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/admin/cms");
      const data = await res.json();
      if (active && res.ok) setVideos(data.cms?.videos || []);
    })();
    return () => {
      active = false;
    };
  }, []);

  const persist = async (next: VideoItem[]) => {
    const res = await fetch("/api/admin/cms", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "videos", data: next }),
    });
    if (res.ok) {
      setVideos(next);
      toast.success("Videos library updated.");
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await persist([
      {
        id: `vid-${Date.now()}`,
        ...draft,
        published: true,
        createdAt: new Date().toISOString(),
      },
      ...videos,
    ]);
    setOpen(false);
    setDraft({ title: "", embedUrl: "", category: "Borrower Rights", duration: "05:00" });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Videos Library CMS</h1>
          <p className="text-sm text-slate-500">Manage educational debt-relief videos and YouTube embeds.</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Video</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {videos.map((v) => (
          <div key={v.id} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">{v.title}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{v.category} • {v.duration}</p>
                <p className="text-[11px] font-mono text-slate-400 mt-1 break-all">{v.embedUrl}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void persist(videos.filter((item) => item.id !== v.id))}
              className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
              aria-label="Delete video"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add Educational Video">
        <form onSubmit={handleAdd} className="space-y-4">
          <input required placeholder="Video Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input required placeholder="YouTube Embed URL" value={draft.embedUrl} onChange={(e) => setDraft({ ...draft, embedUrl: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Category" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <input placeholder="Duration (e.g. 07:30)" value={draft.duration} onChange={(e) => setDraft({ ...draft, duration: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">Save Video</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
