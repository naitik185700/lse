"use client";

import React, { useState } from "react";
import { Plus, Trash2, Loader2 } from "lucide-react";
import type { FAQItem } from "@shared/types/domain";
import DomainBadge from "@/components/ui/DomainBadge";
import DomainSwitchBar from "@/components/ui/DomainSwitchBar";
import Modal from "@/components/ui/Modal";
import { useDomainCms } from "@/lib/useDomainCms";

export default function FaqCmsPage() {
  const { domain, cms, loading, saveSection } = useDomainCms();
  const faqs = cms?.faqs || [];
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<FAQItem>({ question: "", answer: "", category: "General & Legality" });

  const persist = async (next: FAQItem[]) => {
    await saveSection("faqs", next, {
      revalidationPaths: ["/faq", "/"],
      successMessage: `FAQs updated for .${domain.toUpperCase()} & revalidated.`,
    });
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await persist([{ ...draft, id: `faq-${Date.now()}` }, ...faqs]);
    setOpen(false);
    setDraft({ question: "", answer: "", category: "General & Legality" });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">FAQs Manager</h1>
            <DomainBadge domain={domain} />
          </div>
          <p className="text-sm text-slate-500">Manage questions & answers synced to /faq and FAQPage JSON-LD schema.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <DomainSwitchBar />
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add FAQ</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-10 flex justify-center bg-white rounded-2xl border">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
        </div>
      ) : (
        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <div key={faq.id || idx} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start justify-between gap-4">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                  {faq.category || "FAQ"}
                </span>
                <h2 className="text-sm font-bold text-slate-900 mt-1.5">{faq.question}</h2>
                <p className="text-xs text-slate-600 mt-1">{faq.answer}</p>
              </div>
              <button
                type="button"
                onClick={() => void persist(faqs.filter((_, i) => i !== idx))}
                className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                aria-label="Delete FAQ"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add FAQ Item">
        <form onSubmit={handleAdd} className="space-y-4">
          <input
            required
            placeholder="Category (e.g. RBI Guidelines)"
            value={draft.category || ""}
            onChange={(e) => setDraft({ ...draft, category: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <input
            required
            placeholder="Question"
            value={draft.question}
            onChange={(e) => setDraft({ ...draft, question: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <textarea
            required
            rows={4}
            placeholder="Answer..."
            value={draft.answer}
            onChange={(e) => setDraft({ ...draft, answer: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
              Save FAQ
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
