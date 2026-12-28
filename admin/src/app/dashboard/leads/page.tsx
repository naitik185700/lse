"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  Plus,
  UserCheck,
  MessageSquarePlus,
  Repeat,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Loader2,
} from "lucide-react";
import type { EmployeeStaffProfile, LeadRecord, LeadSource, LeadStatus, SiteDomain } from "@shared/types/domain";
import DomainBadge from "@/components/ui/DomainBadge";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastProvider";

const LEAD_STATUSES: LeadStatus[] = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "ONBOARDED",
  "SETTLED",
  "CLOSED",
  "LOST",
];
const LEAD_SOURCES: LeadSource[] = [
  "WEBSITE_FORM",
  "ZOHO_FORM",
  "WHATSAPP",
  "VOICE_AI",
  "MANUAL",
  "CAMPAIGN",
];

export default function LeadsPage() {
  const toast = useToast();
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [employees, setEmployees] = useState<EmployeeStaffProfile[]>([]);
  const [domainCounts, setDomainCounts] = useState({ all: 0, in: 0, com: 0 });
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState("");
  const [domainFilter, setDomainFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sourceFilter, setSourceFilter] = useState("ALL");
  const [assignedFilter, setAssignedFilter] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [noteType, setNoteType] = useState<"CALL" | "WHATSAPP" | "EMAIL">("CALL");
  const [newLead, setNewLead] = useState({
    domain: "in" as SiteDomain,
    fullName: "",
    phone: "",
    email: "",
    loanType: "Personal Loan",
    debtAmount: "",
    city: "",
    message: "",
  });

  const loadLeads = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: "12",
      });
      if (q.trim()) params.set("q", q.trim());
      if (domainFilter !== "ALL") params.set("domain", domainFilter);
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (sourceFilter !== "ALL") params.set("source", sourceFilter);
      if (assignedFilter !== "ALL") params.set("assignedTo", assignedFilter);
      if (dateFrom) params.set("dateFrom", dateFrom);
      if (dateTo) params.set("dateTo", dateTo);

      const res = await fetch(`/api/admin/leads?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to fetch leads");

      setLeads(data.leads || []);
      setEmployees(data.employees || []);
      if (data.domainCounts) setDomainCounts(data.domainCounts);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load leads");
    } finally {
      setLoading(false);
    }
  }, [page, q, domainFilter, statusFilter, sourceFilter, assignedFilter, dateFrom, dateTo, toast]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const params = new URLSearchParams({
          page: String(page),
          pageSize: "12",
        });
        if (q.trim()) params.set("q", q.trim());
        if (domainFilter !== "ALL") params.set("domain", domainFilter);
        if (statusFilter !== "ALL") params.set("status", statusFilter);
        if (sourceFilter !== "ALL") params.set("source", sourceFilter);
        if (assignedFilter !== "ALL") params.set("assignedTo", assignedFilter);
        if (dateFrom) params.set("dateFrom", dateFrom);
        if (dateTo) params.set("dateTo", dateTo);

        const res = await fetch(`/api/admin/leads?${params.toString()}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to fetch leads");
        if (active) {
          setLeads(data.leads || []);
          setEmployees(data.employees || []);
          if (data.domainCounts) setDomainCounts(data.domainCounts);
          setTotal(data.total || 0);
          setTotalPages(data.totalPages || 1);
        }
      } catch (err: unknown) {
        if (active) toast.error(err instanceof Error ? err.message : "Failed to load leads");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [page, q, domainFilter, statusFilter, sourceFilter, assignedFilter, dateFrom, dateTo, toast]);

  const handleUpdateLead = async (
    leadId: string,
    patch: Record<string, unknown>,
    successMsg: string
  ) => {
    try {
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Update failed");
      toast.success(successMsg);
      if (selectedLead && selectedLead.id === leadId && data.lead) {
        setSelectedLead(data.lead);
      }
      await loadLeads();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLead || !noteText.trim()) return;
    try {
      const res = await fetch(`/api/admin/leads/${selectedLead.id}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: noteText, type: noteType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add note");
      setSelectedLead(data.lead);
      setNoteText("");
      toast.success("Progress note added.");
      await loadLeads();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to add note");
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newLead),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create lead");
      toast.success(
        data.isDuplicate
          ? "Duplicate phone/email detected — repeat inquiry logged without overwriting staff assignment."
          : "New lead created."
      );
      setCreateOpen(false);
      setNewLead({
        domain: "in",
        fullName: "",
        phone: "",
        email: "",
        loanType: "Personal Loan",
        debtAmount: "",
        city: "",
        message: "",
      });
      await loadLeads();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create lead");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Lead Management Desk
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {total} matching lead(s) • .IN ({domainCounts.in}) & .COM ({domainCounts.com}) • Real-time sync with duplicate detection.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Manual Lead</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setPage(1);
              setQ(e.target.value);
            }}
            placeholder="Search name, phone, email, city..."
            aria-label="Search leads"
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:border-emerald-600"
          />
        </div>

        <select
          value={domainFilter}
          onChange={(e) => {
            setPage(1);
            setDomainFilter(e.target.value);
          }}
          aria-label="Filter by website domain"
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white font-medium"
        >
          <option value="ALL">All Domains ({domainCounts.all})</option>
          <option value="in">.IN Site ({domainCounts.in})</option>
          <option value="com">.COM Site ({domainCounts.com})</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          aria-label="Filter by lead status"
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option value="ALL">All Statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={sourceFilter}
          onChange={(e) => {
            setPage(1);
            setSourceFilter(e.target.value);
          }}
          aria-label="Filter by source"
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option value="ALL">All Sources</option>
          {LEAD_SOURCES.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </select>

        <select
          value={assignedFilter}
          onChange={(e) => {
            setPage(1);
            setAssignedFilter(e.target.value);
          }}
          aria-label="Filter by assigned staff"
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
        >
          <option value="ALL">All Assignees</option>
          <option value="UNASSIGNED">Unassigned</option>
          {employees.map((emp) => (
            <option key={emp.id} value={emp.id}>
              {emp.name}
            </option>
          ))}
        </select>

        <div className="flex gap-1.5">
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setPage(1);
              setDateFrom(e.target.value);
            }}
            aria-label="Date from"
            className="w-1/2 px-2 py-2 rounded-xl border border-slate-200 text-xs"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => {
              setPage(1);
              setDateTo(e.target.value);
            }}
            aria-label="Date to"
            className="w-1/2 px-2 py-2 rounded-xl border border-slate-200 text-xs"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            <span>Loading leads...</span>
          </div>
        ) : leads.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No leads match your current filters.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3 font-semibold">Borrower</th>
                  <th className="px-4 py-3 font-semibold">Loan & Debt</th>
                  <th className="px-4 py-3 font-semibold">Source</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Assigned Staff</th>
                  <th className="px-4 py-3 font-semibold">Reg. Fee</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                        <DomainBadge domain={lead.domain} />
                        <span>{lead.fullName}</span>
                        {lead.duplicateCount > 0 && (
                          <span
                            title="Repeat inquiry detected"
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-semibold"
                          >
                            <Repeat className="w-2.5 h-2.5" />
                            +{lead.duplicateCount}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {lead.phoneNormalized} • {lead.email || "No email"}
                      </p>
                      <p className="text-[11px] text-slate-400">{lead.city || "India"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800">{lead.loanType}</p>
                      <p className="text-xs text-slate-500">{lead.debtAmount || "—"}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs font-medium text-slate-600">
                        {lead.source.replace(/_/g, " ")}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={lead.status}
                        onChange={(e) =>
                          void handleUpdateLead(
                            lead.id,
                            { status: e.target.value },
                            `Lead status updated to ${e.target.value}`
                          )
                        }
                        aria-label={`Status for ${lead.fullName}`}
                        className="px-2 py-1 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={lead.assignedToId || ""}
                        onChange={(e) =>
                          void handleUpdateLead(
                            lead.id,
                            { assignedToId: e.target.value },
                            "Lead assignment updated."
                          )
                        }
                        aria-label={`Assign staff for ${lead.fullName}`}
                        className="px-2 py-1 rounded-lg border border-slate-200 text-xs bg-white max-w-[160px]"
                      >
                        <option value="">Unassigned</option>
                        {employees.map((emp) => (
                          <option key={emp.id} value={emp.id}>
                            {emp.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={lead.registrationFeeStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedLead(lead)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-emerald-400 text-xs font-semibold text-slate-700 hover:text-emerald-700 cursor-pointer"
                      >
                        <span>Manage</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between text-xs text-slate-600">
          <span>
            Page {page} of {totalPages} ({total} leads)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 bg-white disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Lead Detail & Disbursement Modal */}
      <Modal
        open={Boolean(selectedLead)}
        onClose={() => setSelectedLead(null)}
        title={selectedLead ? `${selectedLead.fullName} — Case & Notes` : "Lead Details"}
        subtitle={
          selectedLead
            ? `${selectedLead.phoneNormalized} • ${selectedLead.loanType} • ${selectedLead.city || "India"}`
            : undefined
        }
        maxWidth="max-w-3xl"
      >
        {selectedLead && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <label
                  htmlFor="modal-fee-status"
                  className="block text-[11px] font-semibold text-slate-500 uppercase mb-1"
                >
                  Registration Fee Status
                </label>
                <select
                  id="modal-fee-status"
                  value={selectedLead.registrationFeeStatus}
                  onChange={(e) =>
                    void handleUpdateLead(
                      selectedLead.id,
                      { registrationFeeStatus: e.target.value },
                      "Registration fee status updated."
                    )
                  }
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                >
                  <option value="PENDING">PENDING</option>
                  <option value="PARTIAL">PARTIAL</option>
                  <option value="PAID">PAID</option>
                  <option value="WAIVED">WAIVED</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="modal-fee-amt"
                  className="block text-[11px] font-semibold text-slate-500 uppercase mb-1"
                >
                  Fee Amount Paid (₹)
                </label>
                <input
                  id="modal-fee-amt"
                  type="number"
                  defaultValue={selectedLead.registrationFeePaid}
                  onBlur={(e) =>
                    void handleUpdateLead(
                      selectedLead.id,
                      { registrationFeePaid: Number(e.target.value) },
                      "Registration fee amount saved."
                    )
                  }
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() =>
                    void handleUpdateLead(
                      selectedLead.id,
                      { convertToClient: true },
                      "Lead converted into active CRM Client profile!"
                    )
                  }
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Convert to Client</span>
                </button>
              </div>
            </div>

            {selectedLead.message && (
              <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-slate-700">
                <strong className="text-slate-900">Borrower Message:</strong> {selectedLead.message}
              </div>
            )}

            {/* Add Sales Note */}
            <form onSubmit={handleAddNote} className="space-y-3">
              <div className="flex items-center justify-between">
                <label htmlFor="lead-note-input" className="text-xs font-bold text-slate-800">
                  Add Sales / Legal Progress Note
                </label>
                <select
                  value={noteType}
                  onChange={(e) => setNoteType(e.target.value as "CALL" | "WHATSAPP" | "EMAIL")}
                  aria-label="Note channel"
                  className="px-2 py-1 rounded-lg border border-slate-200 text-xs bg-white"
                >
                  <option value="CALL">CALL</option>
                  <option value="WHATSAPP">WHATSAPP</option>
                  <option value="EMAIL">EMAIL</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  id="lead-note-input"
                  type="text"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Record call outcome, settlement eligibility, or callback time..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  <span>Save Note</span>
                </button>
              </div>
            </form>

            {/* Inquiry & Notes Timelines */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Progress Notes ({selectedLead.notes.length})
                </h3>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {selectedLead.notes.length === 0 ? (
                    <p className="text-xs text-slate-400">No notes logged yet.</p>
                  ) : (
                    selectedLead.notes.map((n) => (
                      <div key={n.id} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                        <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                          <span className="font-semibold">{n.authorName}</span>
                          <span>{n.type}</span>
                        </div>
                        <p className="text-slate-700">{n.note}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Inquiry History ({selectedLead.inquiryHistory.length})
                </h3>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {selectedLead.inquiryHistory.map((inq, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                      <div className="flex justify-between text-[10px] text-slate-500 mb-1">
                        <span className="font-semibold">{inq.source}</span>
                        <span>{new Date(inq.timestamp).toLocaleDateString()}</span>
                      </div>
                      <p className="text-slate-700">
                        {inq.loanType} {inq.debtAmount ? `(${inq.debtAmount})` : ""}
                      </p>
                      {inq.message && <p className="text-[11px] text-slate-500 mt-0.5">{inq.message}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Manual Create Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add Manual Lead"
        subtitle="Automatically checks for duplicate phone/email and logs repeat inquiries without overwriting active assignments."
      >
        <form onSubmit={handleCreateLead} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="nl-domain" className="block text-xs font-semibold text-slate-700 mb-1">
                Website Attribution *
              </label>
              <select
                id="nl-domain"
                value={newLead.domain}
                onChange={(e) =>
                  setNewLead({ ...newLead, domain: e.target.value === "com" ? "com" : "in" })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="in">loansettlementexpert.in (.IN)</option>
                <option value="com">loansettlementexpert.com (.COM)</option>
              </select>
            </div>
            <div>
              <label htmlFor="nl-name" className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name *
              </label>
              <input
                id="nl-name"
                required
                value={newLead.fullName}
                onChange={(e) => setNewLead({ ...newLead, fullName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="nl-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                Mobile Number *
              </label>
              <input
                id="nl-phone"
                required
                value={newLead.phone}
                onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="nl-email" className="block text-xs font-semibold text-slate-700 mb-1">
                Email
              </label>
              <input
                id="nl-email"
                type="email"
                value={newLead.email}
                onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="nl-loan" className="block text-xs font-semibold text-slate-700 mb-1">
                Loan Category
              </label>
              <input
                id="nl-loan"
                value={newLead.loanType}
                onChange={(e) => setNewLead({ ...newLead, loanType: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="nl-debt" className="block text-xs font-semibold text-slate-700 mb-1">
                Approx. Debt (₹)
              </label>
              <input
                id="nl-debt"
                value={newLead.debtAmount}
                onChange={(e) => setNewLead({ ...newLead, debtAmount: e.target.value })}
                placeholder="e.g. ₹4,50,000"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="nl-city" className="block text-xs font-semibold text-slate-700 mb-1">
                City / State
              </label>
              <input
                id="nl-city"
                value={newLead.city}
                onChange={(e) => setNewLead({ ...newLead, city: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="nl-msg" className="block text-xs font-semibold text-slate-700 mb-1">
              Notes / Situation
            </label>
            <textarea
              id="nl-msg"
              rows={3}
              value={newLead.message}
              onChange={(e) => setNewLead({ ...newLead, message: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              Create Lead
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
