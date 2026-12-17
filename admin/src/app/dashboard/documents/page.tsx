"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, Link2, FolderLock, Loader2 } from "lucide-react";
import type { DocumentRecord } from "@shared/types/domain";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastProvider";

export default function DocumentsVaultPage() {
  const toast = useToast();
  const [docs, setDocs] = useState<DocumentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [signedLinks, setSignedLinks] = useState<Record<string, { url: string; exp: string }>>({});
  const [draft, setDraft] = useState({
    title: "",
    category: "SETTLEMENT_LETTER" as DocumentRecord["category"],
    clientName: "",
    contentPreviewText: "",
  });

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/documents");
    const data = await res.json();
    if (res.ok) setDocs(data.documents || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/admin/documents");
      const data = await res.json();
      if (active) {
        if (res.ok) setDocs(data.documents || []);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleIssueSignedLink = async (docId: string) => {
    const res = await fetch(`/api/admin/documents/${docId}/sign`, { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      setSignedLinks((prev) => ({
        ...prev,
        [docId]: { url: data.signedUrl, exp: data.expiresAt },
      }));
      toast.success("Time-limited HMAC signed download URL generated (valid 5 min).");
    } else {
      toast.error(data.error || "Failed to sign URL");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    if (res.ok) {
      toast.success("Document stored in secure vault.");
      setOpen(false);
      setDraft({ title: "", category: "SETTLEMENT_LETTER", clientName: "", contentPreviewText: "" });
      await load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Secure Document Vault (Signed URLs)
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Settlement letters, NOCs, and legal notices protected with DOCUMENT_SIGNING_SECRET time-limited HMAC tokens.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Document</span>
        </button>
      </div>

      {loading ? (
        <div className="p-10 flex justify-center bg-white rounded-2xl border">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
        </div>
      ) : (
        <div className="space-y-3">
          {docs.map((doc) => {
            const signed = signedLinks[doc.id];
            return (
              <div
                key={doc.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0">
                    <FolderLock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-bold text-slate-900">{doc.title}</h2>
                      <StatusBadge value={doc.category} />
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Client: {doc.clientName} • File: {doc.fileName} ({doc.sizeBytes} B) • Uploaded by {doc.uploadedBy}
                    </p>
                    {signed && (
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                        <a
                          href={signed.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-700 text-white font-semibold"
                        >
                          Download Signed File
                        </a>
                        <span className="text-[11px] text-slate-500">
                          Expires: {new Date(signed.exp).toLocaleTimeString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleIssueSignedLink(doc.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:border-emerald-400 text-xs font-semibold text-slate-700 cursor-pointer flex-shrink-0"
                >
                  <Link2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Generate Signed URL</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add Secure Document Record">
        <form onSubmit={handleCreate} className="space-y-4">
          <input required placeholder="Document Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Client Name" value={draft.clientName} onChange={(e) => setDraft({ ...draft, clientName: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as DocumentRecord["category"] })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
              <option value="SETTLEMENT_LETTER">SETTLEMENT LETTER</option>
              <option value="NO_DUES_CERTIFICATE">NO DUES CERTIFICATE</option>
              <option value="LEGAL_NOTICE">LEGAL NOTICE</option>
              <option value="CLIENT_AGREEMENT">CLIENT AGREEMENT</option>
              <option value="PAYMENT_RECEIPT">PAYMENT RECEIPT</option>
              <option value="RBI_FILING">RBI FILING</option>
            </select>
          </div>
          <textarea required rows={4} placeholder="Document text / summary payload..." value={draft.contentPreviewText} onChange={(e) => setDraft({ ...draft, contentPreviewText: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">Save Document</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
