"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import type { BlogPost, BlogWorkflowStatus } from "@shared/types/domain";
import { useAdminDomain } from "@/components/providers/AdminDomainProvider";
import DomainBadge from "@/components/ui/DomainBadge";
import DomainSwitchBar from "@/components/ui/DomainSwitchBar";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastProvider";

const WORKFLOW_STATUSES: BlogWorkflowStatus[] = [
  "DRAFT",
  "LEGAL_REVIEW",
  "SEO_REVIEW",
  "APPROVED",
  "PUBLISHED",
];

export default function BlogWorkflowPage() {
  const toast = useToast();
  const { domain } = useAdminDomain();
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [isNew, setIsNew] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch(`/api/admin/blogs?domain=${domain}`);
    const data = await res.json();
    if (res.ok) setBlogs(data.blogs || []);
    setLoading(false);
  }, [domain]);

  useEffect(() => {
    let active = true;
    void (async () => {
      setLoading(true);
      setEditing(null);
      const res = await fetch(`/api/admin/blogs?domain=${domain}`);
      const data = await res.json();
      if (active) {
        if (res.ok) setBlogs(data.blogs || []);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [domain]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const method = isNew ? "POST" : "PATCH";
    const res = await fetch(`/api/admin/blogs?domain=${domain}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...editing, domain }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(
        data.revalidation?.revalidated
          ? `Blog saved for .${domain.toUpperCase()} & revalidated!`
          : `Blog saved for .${domain.toUpperCase()}.`
      );
      setEditing(null);
      await load();
    } else {
      toast.error(data.error || "Save failed");
    }
  };

  const handleTransition = async (blog: BlogPost, status: BlogWorkflowStatus) => {
    const res = await fetch(`/api/admin/blogs?domain=${domain}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ domain, slug: blog.slug, status }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(`Moved "${blog.title}" (.${domain.toUpperCase()}) to ${status}.`);
      await load();
    } else {
      toast.error(data.error || "Transition denied");
    }
  };

  const handleDelete = async (slug: string) => {
    const res = await fetch(
      `/api/admin/blogs?domain=${domain}&slug=${encodeURIComponent(slug)}`,
      {
        method: "DELETE",
      }
    );
    const data = await res.json();
    if (res.ok) {
      toast.success("Blog post deleted.");
      await load();
    } else {
      toast.error(data.error || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Blog CMS & Editorial Review Workflow
            </h1>
            <DomainBadge domain={domain} />
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            Draft → Legal/SEO Review → Approved → Published for{" "}
            <span className="font-semibold text-slate-700">
              loansettlementexpert.{domain}
            </span>
            .
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <DomainSwitchBar />
          <button
            type="button"
            onClick={() => {
              setIsNew(true);
              setEditing({
                slug: "",
                title: "",
                date: new Date().toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                }),
                excerpt: "",
                description: "",
                contentHtml: "<h2>Introduction</h2><p>Write article body...</p>",
                readTime: "5 min read",
                status: "DRAFT",
                targetKeyword: "",
              });
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Article</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="p-10 flex justify-center bg-white rounded-2xl border">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <th className="px-4 py-3">Title & Slug</th>
                <th className="px-4 py-3">Author / Keyword</th>
                <th className="px-4 py-3">Workflow Stage</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {blogs.map((b) => (
                <tr key={b.slug} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 max-w-md">
                    <p className="font-semibold text-slate-900">{b.title}</p>
                    <p className="text-[11px] font-mono text-slate-400 truncate">/blog/{b.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <p>{b.authorName || "Legal Editorial Team"}</p>
                    {b.targetKeyword && (
                      <p className="text-[11px] text-emerald-700">{b.targetKeyword}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <StatusBadge value={b.status || "PUBLISHED"} />
                      <select
                        value={b.status || "PUBLISHED"}
                        aria-label={`Workflow stage for ${b.title}`}
                        onChange={(e) =>
                          void handleTransition(b, e.target.value as BlogWorkflowStatus)
                        }
                        className="px-2 py-1 rounded-lg border border-slate-200 text-[11px] bg-white"
                      >
                        {WORKFLOW_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st.replace(/_/g, " ")}
                          </option>
                        ))}
                      </select>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{b.date}</td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNew(false);
                        setEditing(b);
                      }}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                      aria-label={`Edit ${b.title}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(b.slug)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 cursor-pointer"
                      aria-label={`Delete ${b.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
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
        title={isNew ? "Create Blog Post" : `Edit: ${editing?.title}`}
        maxWidth="max-w-3xl"
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="blog-title" className="block text-xs font-semibold text-slate-700 mb-1">
                  Article Title *
                </label>
                <input
                  id="blog-title"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="blog-slug" className="block text-xs font-semibold text-slate-700 mb-1">
                  Slug *
                </label>
                <input
                  id="blog-slug"
                  required
                  disabled={!isNew}
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono disabled:bg-slate-100"
                />
              </div>
              <div>
                <label htmlFor="blog-status" className="block text-xs font-semibold text-slate-700 mb-1">
                  Editorial Stage
                </label>
                <select
                  id="blog-status"
                  value={editing.status || "DRAFT"}
                  onChange={(e) =>
                    setEditing({ ...editing, status: e.target.value as BlogWorkflowStatus })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {WORKFLOW_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="blog-kw" className="block text-xs font-semibold text-slate-700 mb-1">
                  Target SEO Keyword
                </label>
                <input
                  id="blog-kw"
                  value={editing.targetKeyword || ""}
                  onChange={(e) => setEditing({ ...editing, targetKeyword: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label htmlFor="blog-read" className="block text-xs font-semibold text-slate-700 mb-1">
                  Read Time
                </label>
                <input
                  id="blog-read"
                  value={editing.readTime}
                  onChange={(e) => setEditing({ ...editing, readTime: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="blog-desc" className="block text-xs font-semibold text-slate-700 mb-1">
                  Meta Description / Excerpt
                </label>
                <textarea
                  id="blog-desc"
                  rows={2}
                  value={editing.description}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      description: e.target.value,
                      excerpt: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="blog-html" className="block text-xs font-semibold text-slate-700 mb-1">
                  Article HTML Content
                </label>
                <textarea
                  id="blog-html"
                  rows={10}
                  value={editing.contentHtml}
                  onChange={(e) => setEditing({ ...editing, contentHtml: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border text-xs font-semibold"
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
