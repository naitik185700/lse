"use client";

import React, { useState, useEffect, useCallback } from "react";
import { jsPDF } from "jspdf";
import { Plus, FileDown, Calculator, Loader2 } from "lucide-react";
import type { FinancialSettings, PaymentLedgerEntry } from "@shared/types/domain";
import { calculateSettlementEstimate, formatINR } from "@shared/domain/settlement";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastProvider";

export default function PaymentsAndReceiptsPage() {
  const toast = useToast();
  const [payments, setPayments] = useState<PaymentLedgerEntry[]>([]);
  const [settings, setSettings] = useState<FinancialSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [ccDebt, setCcDebt] = useState(150000);
  const [plDebt, setPlDebt] = useState(350000);
  const [tenure, setTenure] = useState(12);

  const [form, setForm] = useState({
    payerName: "",
    payerPhone: "",
    payerEmail: "",
    category: "RETAINER_FEE" as PaymentLedgerEntry["category"],
    amount: 15000,
    paymentMode: "UPI" as PaymentLedgerEntry["paymentMode"],
    transactionRef: "",
    status: "PAID" as PaymentLedgerEntry["status"],
  });

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/crm/payments");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load payments");
      setPayments(data.items || []);
      setSettings(data.financialSettings || null);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load payments");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await fetch("/api/crm/payments");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load payments");
        if (active) {
          setPayments(data.items || []);
          setSettings(data.financialSettings || null);
        }
      } catch (err: unknown) {
        if (active) toast.error(err instanceof Error ? err.message : "Failed to load payments");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [toast]);

  const waiverRate = settings?.baselineSettlementWaiverRate ?? 0.5;
  const estimate = calculateSettlementEstimate(ccDebt, plDebt, tenure, waiverRate);
  const gstPercent = settings?.gstPercent ?? 18;
  const estimatedSuccessFee = Math.round(
    (estimate.totalSavings * (settings?.defaultSuccessFeePercent ?? 10)) / 100
  );

  const handleCreatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const gstAmount = Math.round((form.amount * gstPercent) / 100);
    const totalAmount = form.amount + gstAmount;
    const prefix = settings?.invoicePrefix || "LSE-RCPT";
    const receiptNumber = `${prefix}-2026-${String(payments.length + 43).padStart(4, "0")}`;

    const res = await fetch("/api/crm/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        receiptNumber,
        gstAmount,
        totalAmount,
        paidAt: new Date().toISOString(),
        recordedBy: "Admin Desk",
      }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(`Recorded receipt ${receiptNumber}.`);
      setModalOpen(false);
      await load();
    } else {
      toast.error(data.error || "Failed to record payment");
    }
  };

  const handleDownloadPdfReceipt = (entry: PaymentLedgerEntry) => {
    const doc = new jsPDF();
    doc.setFillColor(6, 78, 59);
    doc.rect(0, 0, 210, 32, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.text("LOAN SETTLE EXPERTS", 16, 15);
    doc.setFontSize(10);
    doc.text("Official Advisory Payment Receipt", 16, 23);

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(11);
    let y = 46;
    const rows = [
      ["Receipt Number:", entry.receiptNumber],
      ["Legal Entity:", settings?.legalEntityName || "Loan Settle Experts Advisory Pvt. Ltd."],
      ["GSTIN:", settings?.gstin || "06AABCL1234F1Z5"],
      ["Payer Name:", entry.payerName],
      ["Phone / Email:", `${entry.payerPhone || "N/A"} / ${entry.payerEmail || "N/A"}`],
      ["Fee Category:", entry.category.replace(/_/g, " ")],
      ["Payment Mode:", `${entry.paymentMode} (Ref: ${entry.transactionRef})`],
      ["Base Amount:", `INR ${entry.amount.toLocaleString("en-IN")}`],
      ["GST:", `INR ${entry.gstAmount.toLocaleString("en-IN")}`],
      ["Total Paid:", `INR ${entry.totalAmount.toLocaleString("en-IN")}`],
      ["Status:", entry.status],
      ["Date:", new Date(entry.paidAt).toLocaleString()],
    ];

    for (const [label, val] of rows) {
      doc.setFont("helvetica", "bold");
      doc.text(label, 16, y);
      doc.setFont("helvetica", "normal");
      doc.text(val, 70, y);
      y += 9;
    }

    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(
      "Note: Advisory retainer & legal fee receipt. Settlement payments to lenders are remitted directly to the bank/NBFC.",
      16,
      y + 14
    );

    doc.save(`${entry.receiptNumber}.pdf`);
    toast.success(`Downloaded ${entry.receiptNumber}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Payments Ledger, Calculator & PDF Receipts
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track registration/retainer/success fees, calculate settlement economics, and generate PDF receipts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Record Payment</span>
        </button>
      </div>

      {/* Shared Settlement Calculator Widget */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Calculator className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900">
            Shared Settlement & Advisory Fee Breakdown
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="calc-cc" className="block text-xs font-semibold text-slate-600 mb-1">
              Credit Card Debt (₹)
            </label>
            <input
              id="calc-cc"
              type="number"
              value={ccDebt}
              onChange={(e) => setCcDebt(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="calc-pl" className="block text-xs font-semibold text-slate-600 mb-1">
              Personal / Business Loan Debt (₹)
            </label>
            <input
              id="calc-pl"
              type="number"
              value={plDebt}
              onChange={(e) => setPlDebt(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div>
            <label htmlFor="calc-tenure" className="block text-xs font-semibold text-slate-600 mb-1">
              Settlement Tenure (Months)
            </label>
            <input
              id="calc-tenure"
              type="number"
              min={1}
              max={36}
              value={tenure}
              onChange={(e) => setTenure(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-[11px] text-slate-500">Total Debt</p>
            <p className="text-sm font-bold text-slate-900">{formatINR(estimate.totalDebt)}</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <p className="text-[11px] text-emerald-700">Est. Settlement</p>
            <p className="text-sm font-bold text-emerald-900">
              {formatINR(estimate.settlementAmount)}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-teal-50 border border-teal-200">
            <p className="text-[11px] text-teal-700">Est. Client Savings</p>
            <p className="text-sm font-bold text-teal-900">{formatINR(estimate.totalSavings)}</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-[11px] text-slate-500">Monthly OTS EMI</p>
            <p className="text-sm font-bold text-slate-900">{formatINR(estimate.monthlyEmi)}</p>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <p className="text-[11px] text-amber-800">
              Success Fee ({settings?.defaultSuccessFeePercent ?? 10}%)
            </p>
            <p className="text-sm font-bold text-amber-950">{formatINR(estimatedSuccessFee)}</p>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-10 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            <span>Loading payment ledger...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Receipt #</th>
                  <th className="px-4 py-3">Payer</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Total (incl. GST)</th>
                  <th className="px-4 py-3">Mode & Ref</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">PDF Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                      {p.receiptNumber}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{p.payerName}</p>
                      <p className="text-xs text-slate-500">{p.payerPhone}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{p.category.replace(/_/g, " ")}</td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {formatINR(p.totalAmount)}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {p.paymentMode} • {p.transactionRef}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={p.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDownloadPdfReceipt(p)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Download PDF</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Fee Payment">
        <form onSubmit={handleCreatePayment} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              required
              placeholder="Payer Full Name"
              value={form.payerName}
              onChange={(e) => setForm({ ...form, payerName: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <input
              placeholder="Payer Phone"
              value={form.payerPhone}
              onChange={(e) => setForm({ ...form, payerPhone: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <select
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value as PaymentLedgerEntry["category"] })
              }
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="REGISTRATION_FEE">REGISTRATION FEE</option>
              <option value="RETAINER_FEE">RETAINER FEE</option>
              <option value="SUCCESS_FEE">SUCCESS FEE</option>
              <option value="LEGAL_FILING_FEE">LEGAL FILING FEE</option>
            </select>
            <input
              type="number"
              required
              placeholder="Base Amount (₹)"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <select
              value={form.paymentMode}
              onChange={(e) =>
                setForm({
                  ...form,
                  paymentMode: e.target.value as PaymentLedgerEntry["paymentMode"],
                })
              }
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
            >
              <option value="UPI">UPI</option>
              <option value="NEFT_RTGS">NEFT / RTGS</option>
              <option value="CARD">CARD</option>
              <option value="RAZORPAY">RAZORPAY</option>
              <option value="BANK_TRANSFER">BANK TRANSFER</option>
            </select>
            <input
              required
              placeholder="Transaction Reference #"
              value={form.transactionRef}
              onChange={(e) => setForm({ ...form, transactionRef: e.target.value })}
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
            >
              Save Payment Entry
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
