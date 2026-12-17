"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, Briefcase, Loader2 } from "lucide-react";
import type { ClientProfile, LoanAccount } from "@shared/types/domain";
import { formatINR } from "@shared/domain/settlement";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastProvider";

export default function ClientsCrmPage() {
  const toast = useToast();
  const [clients, setClients] = useState<ClientProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<ClientProfile | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [newClient, setNewClient] = useState({
    fullName: "",
    phone: "",
    email: "",
    city: "",
    totalDebt: 500000,
    assignedAdvisorName: "Adv. Rajesh Verma",
  });

  const [newLoan, setNewLoan] = useState<Omit<LoanAccount, "id">>({
    lenderName: "",
    loanType: "Personal Loan",
    accountNumberMasked: "XXXX-1001",
    principalOutstanding: 200000,
    totalOutstanding: 250000,
    missedEmis: 3,
    npaStatus: "SMA_2",
    targetSettlementAmount: 125000,
    status: "ACTIVE",
  });

  const loadClients = useCallback(async () => {
    try {
      const res = await fetch("/api/crm/clients");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load clients");
      setClients(data.items || []);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load clients");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await fetch("/api/crm/clients");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load clients");
        if (active) setClients(data.items || []);
      } catch (err: unknown) {
        if (active) toast.error(err instanceof Error ? err.message : "Failed to load clients");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [toast]);

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/crm/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newClient,
        clientCode: `LSE-2026-${String(clients.length + 101).padStart(4, "0")}`,
        estimatedSettlement: Math.round(newClient.totalDebt * 0.5),
        status: "ACTIVE",
        loanAccounts: [],
        onboardedAt: new Date().toISOString(),
      }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success("Client profile created.");
      setCreateOpen(false);
      await loadClients();
    } else {
      toast.error(data.error || "Create failed");
    }
  };

  const handleAddLoanAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) return;
    const loan: LoanAccount = {
      ...newLoan,
      id: `loan-${Date.now()}`,
    };
    const nextLoans = [...(selectedClient.loanAccounts || []), loan];
    const totalDebt = nextLoans.reduce((s, l) => s + l.totalOutstanding, 0);
    const estSettle = nextLoans.reduce((s, l) => s + l.targetSettlementAmount, 0);

    const res = await fetch("/api/crm/clients", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: selectedClient.id,
        loanAccounts: nextLoans,
        totalDebt,
        estimatedSettlement: estSettle,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setSelectedClient(data.item);
      setNewLoan({
        lenderName: "",
        loanType: "Personal Loan",
        accountNumberMasked: "XXXX-1001",
        principalOutstanding: 200000,
        totalOutstanding: 250000,
        missedEmis: 3,
        npaStatus: "SMA_2",
        targetSettlementAmount: 125000,
        status: "ACTIVE",
      });
      toast.success("Loan account added to client portfolio.");
      await loadClients();
    } else {
      toast.error(data.error || "Failed to add loan");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Client Profiles & Loan Accounts
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track enrolled borrowers, linked bank/NBFC loan accounts, NPA aging, and OTS targets.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Onboard Client</span>
        </button>
      </div>

      {loading ? (
        <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-500 bg-white rounded-2xl border border-slate-200">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
          <span>Loading client portfolios...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {clients.map((client) => (
            <div
              key={client.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-mono text-emerald-700 font-semibold">
                    {client.clientCode}
                  </span>
                  <h2 className="text-base font-bold text-slate-900">{client.fullName}</h2>
                  <p className="text-xs text-slate-500">
                    {client.phone} • {client.city} • Advisor: {client.assignedAdvisorName}
                  </p>
                </div>
                <StatusBadge value={client.status} />
              </div>

              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
                <div>
                  <p className="text-slate-500">Total Debt</p>
                  <p className="font-bold text-slate-900">{formatINR(client.totalDebt)}</p>
                </div>
                <div>
                  <p className="text-slate-500">Target OTS</p>
                  <p className="font-bold text-emerald-700">
                    {formatINR(client.estimatedSettlement)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500">Accounts</p>
                  <p className="font-bold text-slate-900">
                    {client.loanAccounts?.length || 0} Loan(s)
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedClient(client)}
                className="w-full inline-flex items-center justify-center gap-2 py-2 rounded-xl border border-slate-200 hover:border-emerald-400 text-xs font-semibold text-slate-700 hover:text-emerald-700 cursor-pointer"
              >
                <Briefcase className="w-3.5 h-3.5" />
                <span>Manage Linked Loan Accounts</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Loan Accounts Modal */}
      <Modal
        open={Boolean(selectedClient)}
        onClose={() => setSelectedClient(null)}
        title={selectedClient ? `${selectedClient.fullName} — Linked Loan Accounts` : "Loans"}
        maxWidth="max-w-3xl"
      >
        {selectedClient && (
          <div className="space-y-6">
            <div className="space-y-2.5">
              {(selectedClient.loanAccounts || []).map((loan) => (
                <div
                  key={loan.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900">
                      {loan.lenderName} — {loan.loanType} ({loan.accountNumberMasked})
                    </p>
                    <p className="text-slate-500 mt-0.5">
                      Outstanding: {formatINR(loan.totalOutstanding)} • Target OTS:{" "}
                      {formatINR(loan.targetSettlementAmount)} • Missed EMIs: {loan.missedEmis}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge value={loan.npaStatus} />
                    <StatusBadge value={loan.status} />
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddLoanAccount}
              className="border-t border-slate-200 pt-4 space-y-3"
            >
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Link Additional Loan Account
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  placeholder="Lender (e.g. ICICI Bank)"
                  value={newLoan.lenderName}
                  onChange={(e) => setNewLoan({ ...newLoan, lenderName: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <input
                  required
                  placeholder="Loan Type"
                  value={newLoan.loanType}
                  onChange={(e) => setNewLoan({ ...newLoan, loanType: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <input
                  placeholder="Masked A/c (XXXX-1234)"
                  value={newLoan.accountNumberMasked}
                  onChange={(e) =>
                    setNewLoan({ ...newLoan, accountNumberMasked: e.target.value })
                  }
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <input
                  type="number"
                  placeholder="Outstanding (₹)"
                  value={newLoan.totalOutstanding}
                  onChange={(e) =>
                    setNewLoan({ ...newLoan, totalOutstanding: Number(e.target.value) })
                  }
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <input
                  type="number"
                  placeholder="Target Settlement (₹)"
                  value={newLoan.targetSettlementAmount}
                  onChange={(e) =>
                    setNewLoan({ ...newLoan, targetSettlementAmount: Number(e.target.value) })
                  }
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
                <select
                  value={newLoan.npaStatus}
                  onChange={(e) =>
                    setNewLoan({
                      ...newLoan,
                      npaStatus: e.target.value as LoanAccount["npaStatus"],
                    })
                  }
                  className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                >
                  <option value="STANDARD">STANDARD</option>
                  <option value="SMA_1">SMA 1</option>
                  <option value="SMA_2">SMA 2</option>
                  <option value="NPA">NPA</option>
                  <option value="WRITTEN_OFF">WRITTEN OFF</option>
                </select>
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
              >
                Add Loan Account
              </button>
            </form>
          </div>
        )}
      </Modal>

      {/* Create Client Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Onboard New Client"
      >
        <form onSubmit={handleCreateClient} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Client Full Name"
              value={newClient.fullName}
              onChange={(e) => setNewClient({ ...newClient, fullName: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <input
              required
              placeholder="Phone"
              value={newClient.phone}
              onChange={(e) => setNewClient({ ...newClient, phone: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="email"
              placeholder="Email"
              value={newClient.email}
              onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <input
              placeholder="City"
              value={newClient.city}
              onChange={(e) => setNewClient({ ...newClient, city: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="number"
              placeholder="Total Debt (₹)"
              value={newClient.totalDebt}
              onChange={(e) => setNewClient({ ...newClient, totalDebt: Number(e.target.value) })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <input
              placeholder="Assigned Legal Advisor"
              value={newClient.assignedAdvisorName}
              onChange={(e) =>
                setNewClient({ ...newClient, assignedAdvisorName: e.target.value })
              }
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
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
              Create Client
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
