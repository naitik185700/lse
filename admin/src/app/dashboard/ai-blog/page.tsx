"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, Loader2, ArrowRight } from "lucide-react";
import { useAdminDomain } from "@/components/providers/AdminDomainProvider";
import DomainBadge from "@/components/ui/DomainBadge";
import DomainSwitchBar from "@/components/ui/DomainSwitchBar";
import { useToast } from "@/components/ui/ToastProvider";

export default function AiBlogStudioPage() {
  const toast = useToast();
  const { domain } = useAdminDomain();
  const [topic, setTopic] = useState("");
  const [targetKeyword, setTargetKeyword] = useState("");
  const [tone, setTone] = useState("authoritative RBI-compliant legal guide");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    domain?: "in" | "com";
    providerUsed: string;
    openAiConfigured: boolean;
    generated: { title: string; description: string; contentHtml: string; slug: string };
  } | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/ai-blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain, topic, targetKeyword, tone, saveAsDraft: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data);
      toast.success(`AI draft saved to .${domain.toUpperCase()} Blog Workflow as DRAFT.`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to generate draft");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              AI Content & SEO Brief Studio
            </h1>
            <DomainBadge domain={domain} />
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            Generates RBI-compliant blog drafts for{" "}
            <span className="font-semibold text-slate-700">
              loansettlementexpert.{domain}
            </span>
            .
          </p>
        </div>
        <DomainSwitchBar />
      </div>

      <form
        onSubmit={handleGenerate}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4"
      >
        <div>
          <label htmlFor="ai-topic" className="block text-xs font-semibold text-slate-700 mb-1">
            Article Topic / Borrower Question *
          </label>
          <input
            id="ai-topic"
            required
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. RBI Rules on Credit Card OTS and CIBIL Status in 2026"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ai-kw" className="block text-xs font-semibold text-slate-700 mb-1">
              Target SEO Keyword
            </label>
            <input
              id="ai-kw"
              value={targetKeyword}
              onChange={(e) => setTargetKeyword(e.target.value)}
              placeholder="e.g. credit card one time settlement rules india"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ai-tone" className="block text-xs font-semibold text-slate-700 mb-1">
              Editorial Tone
            </label>
            <select
              id="ai-tone"
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="authoritative RBI-compliant legal guide">
                Authoritative RBI-Compliant Legal Guide
              </option>
              <option value="empathetic borrower reassurance">
                Empathetic Borrower Reassurance
              </option>
              <option value="step-by-step procedural checklist">
                Step-by-Step Procedural Checklist
              </option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          <span>{loading ? "Drafting..." : "Generate Brief & Save as Blog Draft"}</span>
        </button>
      </form>

      {result && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Engine: {result.providerUsed}
            </span>
            <Link
              href="/dashboard/blog"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
            >
              <span>Review in Blog Workflow</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <h2 className="text-lg font-bold text-slate-900">{result.generated.title}</h2>
          <p className="text-xs text-slate-600">{result.generated.description}</p>
          <div
            className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-2 [&>h2]:font-bold [&>h2]:text-sm [&>h2]:text-slate-900 [&>ul]:list-disc [&>ul]:pl-5 [&>ol]:list-decimal [&>ol]:pl-5"
            dangerouslySetInnerHTML={{ __html: result.generated.contentHtml }}
          />
        </div>
      )}
    </div>
  );
}
