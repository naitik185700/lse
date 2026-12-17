"use client";

import React, { useState, useEffect } from "react";
import { Plus, Trash2, Loader2 } from "lucide-react";
import type { FAQItem } from "@shared/types/domain";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";

export default function FaqCmsPage() {
  const toast = useToast();
  const [faqs, setFaqs] = useState<FAQItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<FAQItem>({ question: "", answer: "", category: "General & Legality" });

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/admin/cms");
      const data = await res.json();
      if (active) {
        if (res.ok) setFaqs(data.cms?.faqs || []);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const persist = async (next: FAQItem[]) => {
    const res = await fetch("/api/admin/cms", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ section: "faqs", data: next, revalidationPaths: ["/faq", "/"] }),
    });
    const data = await res.json();
    if (res.ok) {
      setFaqs(data.cms.faqs);
      toast.success("FAQs updated & public site revalidated.");
    } else {
      toast.error(data.error || "Update failed");
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await persist([{ ...draft, id: `faq-${Date.now()}` }, ...faqs]);
    setOpen(false);
    setDraft({ question: "", answer: "", category: "General & Legality" });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">FAQs Manager</h1>
          <p className="text-sm text-slate-500">Manage questions & answers synced to /faq and FAQPage JSON-LD schema.</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add FAQ</span>
        </button>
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
