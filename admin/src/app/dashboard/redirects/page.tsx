"use client";

import React, { useState, useEffect } from "react";
import { Plus, Trash2, ArrowRightLeft } from "lucide-react";
import type { RedirectRule } from "@shared/types/domain";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";

export default function RedirectsCmsPage() {
  const toast = useToast();
  const [redirects, setRedirects] = useState<RedirectRule[]>([]);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ source: "/old-path", destination: "/services", permanent: true });

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/admin/cms");
      const data = await res.json();
      if (active && res.ok) setRedirects(data.cms?.redirects || []);
    })();
    return () => {
      active = false;
    };
  }, []);

  const persist = async (next: RedirectRule[]) => {
    const res = await fetch("/api/admin/cms", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "redirects", data: next }),
    });
    if (res.ok) {
      setRedirects(next);
      toast.success("301/302 Redirects updated & synced to public proxy.");
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSource = draft.source.startsWith("/") ? draft.source : `/${draft.source}`;
    await persist([
      {
        id: `redir-${Date.now()}`,
        source: cleanSource,
        destination: draft.destination,
        permanent: draft.permanent,
        enabled: true,
        hits: 0,
        createdAt: new Date().toISOString(),
      },
      ...redirects,
    ]);
    setOpen(false);
    setDraft({ source: "/old-path", destination: "/services", permanent: true });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">301 Redirect Manager</h1>
          <p className="text-sm text-slate-500">Rules apply live on the public website via shared Next.js Proxy.</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>Add Redirect Rule</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
              <th className="px-4 py-3">Source Path</th>
              <th className="px-4 py-3">Destination</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Enabled</th>
              <th className="px-4 py-3 text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {redirects.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-mono text-xs text-slate-900">{r.source}</td>
                <td className="px-4 py-3 font-mono text-xs text-emerald-700 flex items-center gap-1.5">
                  <ArrowRightLeft className="w-3.5 h-3.5 text-slate-400" />
                  <span>{r.destination}</span>
                </td>
                <td className="px-4 py-3 text-xs font-semibold">{r.permanent ? "301 / 308 Permanent" : "302 / 307 Temp"}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() =>
                      void persist(
                        redirects.map((item) =>
                          item.id === r.id ? { ...item, enabled: !item.enabled } : item
                        )
                      )
                    }
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                      r.enabled ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {r.enabled ? "ENABLED" : "DISABLED"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => void persist(redirects.filter((item) => item.id !== r.id))}
                    className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                    aria-label="Delete redirect"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Create Redirect Rule">
        <form onSubmit={handleAdd} className="space-y-4">
          <input required placeholder="Source Path (e.g. /legacy-loan.html)" value={draft.source} onChange={(e) => setDraft({ ...draft, source: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono" />
          <input required placeholder="Destination (e.g. /services/personal-loan-settlement)" value={draft.destination} onChange={(e) => setDraft({ ...draft, destination: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono" />
          <label className="flex items-center gap-2 text-xs font-medium">
            <input type="checkbox" checked={draft.permanent} onChange={(e) => setDraft({ ...draft, permanent: e.target.checked })} />
            <span>Permanent Redirect (301/308)</span>
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">Add Redirect</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
