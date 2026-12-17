"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, Search, Play, Trash2, Loader2 } from "lucide-react";
import type { SeoAuditReport, SeoKeyword } from "@shared/types/domain";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";

export default function SeoIntelligencePage() {
  const toast = useToast();
  const [keywords, setKeywords] = useState<SeoKeyword[]>([]);
  const [audits, setAudits] = useState<SeoAuditReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningAudit, setRunningAudit] = useState(false);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({
    keyword: "",
    targetUrl: "/",
    currentRank: 8,
    previousRank: 11,
    monthlyVolume: 2400,
    searchIntent: "COMMERCIAL" as SeoKeyword["searchIntent"],
    competitorGapNote: "",
  });

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/seo");
    const data = await res.json();
    if (res.ok) {
      setKeywords(data.keywords || []);
      setAudits(data.audits || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/admin/seo");
      const data = await res.json();
      if (active) {
        if (res.ok) {
          setKeywords(data.keywords || []);
          setAudits(data.audits || []);
        }
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleRunDailyAudit = async () => {
    setRunningAudit(true);
    try {
      const res = await fetch("/api/cron/seo-daily", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Audit failed");
      toast.success(`SEO audit finished: score ${data.report.overallScore}/100.`);
      await load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Audit failed");
    } finally {
      setRunningAudit(false);
    }
  };

  const handleAddKeyword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/seo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    if (res.ok) {
      toast.success("Target keyword added.");
      setOpen(false);
      await load();
    }
  };

  const handleDeleteKw = async (id: string) => {
    const res = await fetch(`/api/admin/seo?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Keyword removed.");
      await load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            SEO Intelligence & Daily Audits
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track target keywords, SERP positions, competitor content gaps, and run /api/cron/seo-daily audits.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={runningAudit}
            onClick={handleRunDailyAudit}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold hover:bg-slate-50 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 text-emerald-600" />
            <span>{runningAudit ? "Auditing..." : "Run Daily SEO Audit"}</span>
          </button>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Keyword</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-10 flex justify-center bg-white rounded-2xl border">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
        </div>
      ) : (
        <>
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
              <Search className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">Target Keywords & SERP Metrics</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                    <th className="px-4 py-3">Keyword</th>
                    <th className="px-4 py-3">Target URL</th>
                    <th className="px-4 py-3">Rank</th>
                    <th className="px-4 py-3">Volume / Clicks</th>
                    <th className="px-4 py-3">Competitor Gap Note</th>
                    <th className="px-4 py-3 text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {keywords.map((kw) => {
                    const delta = kw.previousRank - kw.currentRank;
                    return (
                      <tr key={kw.id}>
                        <td className="px-4 py-3 font-semibold text-slate-900">{kw.keyword}</td>
                        <td className="px-4 py-3 font-mono text-xs text-emerald-700">{kw.targetUrl}</td>
                        <td className="px-4 py-3 font-bold">
                          #{kw.currentRank}{" "}
                          <span className={delta >= 0 ? "text-emerald-600 text-[11px]" : "text-rose-600 text-[11px]"}>
                            ({delta >= 0 ? `+${delta}` : delta})
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {kw.monthlyVolume.toLocaleString()} / {kw.clicks30d.toLocaleString()} clicks
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 max-w-xs">{kw.competitorGapNote}</td>
                        <td className="px-4 py-3 text-right">
                          <button type="button" onClick={() => void handleDeleteKw(kw.id)} className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer" aria-label="Delete keyword">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">Recent Daily SEO Audit Reports</h2>
            <div className="space-y-3">
              {audits.map((a) => (
                <div key={a.id} className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">
                      Score: {a.overallScore}/100 • {a.indexedPages} Indexable Pages
                    </span>
                    <span className="text-slate-500">
                      {a.triggeredBy} • {new Date(a.runAt).toLocaleString()}
                    </span>
                  </div>
                  <ul className="list-disc pl-5 text-slate-600 space-y-1">
                    {a.findings.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Track Target Keyword">
        <form onSubmit={handleAddKeyword} className="space-y-4">
          <input required placeholder="Keyword" value={draft.keyword} onChange={(e) => setDraft({ ...draft, keyword: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input required placeholder="Target URL (e.g. /services/personal-loan-settlement)" value={draft.targetUrl} onChange={(e) => setDraft({ ...draft, targetUrl: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono" />
          <div className="grid grid-cols-3 gap-3">
            <input type="number" placeholder="Rank" value={draft.currentRank} onChange={(e) => setDraft({ ...draft, currentRank: Number(e.target.value) })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <input type="number" placeholder="Volume" value={draft.monthlyVolume} onChange={(e) => setDraft({ ...draft, monthlyVolume: Number(e.target.value) })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <select value={draft.searchIntent} onChange={(e) => setDraft({ ...draft, searchIntent: e.target.value as SeoKeyword["searchIntent"] })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
              <option value="COMMERCIAL">COMMERCIAL</option>
              <option value="INFORMATIONAL">INFORMATIONAL</option>
              <option value="TRANSACTIONAL">TRANSACTIONAL</option>
            </select>
          </div>
          <textarea rows={2} placeholder="Competitor Gap Note" value={draft.competitorGapNote} onChange={(e) => setDraft({ ...draft, competitorGapNote: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">Save Keyword</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
