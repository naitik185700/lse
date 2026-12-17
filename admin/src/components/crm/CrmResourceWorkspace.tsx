"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, Search, Pencil, Trash2, Loader2 } from "lucide-react";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastProvider";

export interface CrmFieldDef {
  name: string;
  label: string;
  type: "text" | "number" | "date" | "datetime-local" | "textarea" | "select" | "checkbox";
  required?: boolean;
  options?: string[];
  placeholder?: string;
}

export interface CrmColumnDef<T> {
  key: string;
  label: string;
  isBadge?: boolean;
  render?: (item: T) => React.ReactNode;
}

export default function CrmResourceWorkspace<T extends { id: string }>({
  title,
  subtitle,
  endpoint,
  entityLabel,
  columns,
  fields,
  defaultValues,
  statusFilterField,
  statusFilterOptions,
}: {
  title: string;
  subtitle: string;
  endpoint: string;
  entityLabel: string;
  columns: CrmColumnDef<T>[];
  fields: CrmFieldDef[];
  defaultValues: Record<string, unknown>;
  statusFilterField?: string;
  statusFilterOptions?: string[];
}) {
  const toast = useToast();
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formState, setFormState] = useState<Record<string, unknown>>(defaultValues);
  const [saving, setSaving] = useState(false);

  const fetchItems = useCallback(async () => {
    try {
      const res = await fetch(endpoint);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load records");
      setItems(data.items || []);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load records");
    } finally {
      setLoading(false);
    }
  }, [endpoint, toast]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await fetch(endpoint);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load records");
        if (active) setItems(data.items || []);
      } catch (err: unknown) {
        if (active) toast.error(err instanceof Error ? err.message : "Failed to load records");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [endpoint, toast]);

  const openCreate = () => {
    setEditingId(null);
    setFormState({ ...defaultValues });
    setModalOpen(true);
  };

  const openEdit = (item: T) => {
    setEditingId(item.id);
    setFormState({ ...(item as unknown as Record<string, unknown>) });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const method = editingId ? "PATCH" : "POST";
      const payload = editingId ? { ...formState, id: editingId } : formState;
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      toast.success(
        editingId ? `${entityLabel} updated.` : `New ${entityLabel.toLowerCase()} created.`
      );
      setModalOpen(false);
      await fetchItems();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`${endpoint}?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      toast.success(`${entityLabel} deleted.`);
      await fetchItems();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const filtered = items.filter((item) => {
    const rec = item as unknown as Record<string, unknown>;
    if (statusFilterField && statusFilter !== "ALL") {
      if (String(rec[statusFilterField] || "") !== statusFilter) return false;
    }
    if (search.trim()) {
      const hay = JSON.stringify(item).toLowerCase();
      if (!hay.includes(search.trim().toLowerCase())) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h1>
          <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add {entityLabel}</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${entityLabel.toLowerCase()}s...`}
            aria-label={`Search ${entityLabel}`}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-emerald-600"
          />
        </div>
        {statusFilterOptions && statusFilterOptions.length > 0 && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
          >
            <option value="ALL">All Statuses</option>
            {statusFilterOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            <span>Loading {entityLabel.toLowerCase()} records...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-700">
              No {entityLabel.toLowerCase()} records found
            </p>
            <p className="text-xs text-slate-500">
              Adjust your search filter or add a new record to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  {columns.map((col) => (
                    <th key={col.key} className="px-4 py-3 font-semibold">
                      {col.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => {
                  const rec = item as unknown as Record<string, unknown>;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      {columns.map((col) => (
                        <td key={col.key} className="px-4 py-3 text-slate-700">
                          {col.render ? (
                            col.render(item)
                          ) : col.isBadge ? (
                            <StatusBadge value={String(rec[col.key] || "")} />
                          ) : (
                            <span>{String(rec[col.key] ?? "—")}</span>
                          )}
                        </td>
                      ))}
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            aria-label={`Edit ${entityLabel}`}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            aria-label={`Delete ${entityLabel}`}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? `Edit ${entityLabel}` : `New ${entityLabel}`}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fields.map((field) => {
              const id = `crm-field-${field.name}`;
              const val = formState[field.name];
              if (field.type === "checkbox") {
                return (
                  <label
                    key={field.name}
                    htmlFor={id}
                    className="sm:col-span-2 flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-medium text-slate-800 cursor-pointer"
                  >
                    <input
                      id={id}
                      type="checkbox"
                      checked={Boolean(val)}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, [field.name]: e.target.checked }))
                      }
                      className="rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                    />
                    <span>{field.label}</span>
                  </label>
                );
              }
              if (field.type === "textarea") {
                return (
                  <div key={field.name} className="sm:col-span-2">
                    <label htmlFor={id} className="block text-xs font-semibold text-slate-700 mb-1">
                      {field.label}
                    </label>
                    <textarea
                      id={id}
                      rows={3}
                      required={field.required}
                      value={String(val ?? "")}
                      placeholder={field.placeholder}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, [field.name]: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:border-emerald-600"
                    />
                  </div>
                );
              }
              if (field.type === "select") {
                return (
                  <div key={field.name}>
                    <label htmlFor={id} className="block text-xs font-semibold text-slate-700 mb-1">
                      {field.label}
                    </label>
                    <select
                      id={id}
                      required={field.required}
                      value={String(val ?? "")}
                      onChange={(e) =>
                        setFormState((prev) => ({ ...prev, [field.name]: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:border-emerald-600"
                    >
                      {(field.options || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }
              return (
                <div key={field.name}>
                  <label htmlFor={id} className="block text-xs font-semibold text-slate-700 mb-1">
                    {field.label}
                  </label>
                  <input
                    id={id}
                    type={field.type}
                    required={field.required}
                    value={String(val ?? "")}
                    placeholder={field.placeholder}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        [field.name]:
                          field.type === "number" ? Number(e.target.value) : e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:border-emerald-600"
                  />
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingId ? "Save Changes" : `Create ${entityLabel}`}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
