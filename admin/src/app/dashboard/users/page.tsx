"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Plus, ShieldOff, KeyRound, Loader2 } from "lucide-react";
import type { RoleName } from "@shared/types/domain";
import Modal from "@/components/ui/Modal";
import StatusBadge from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/ToastProvider";

interface ClientSafeUser {
  id: string;
  email: string;
  name: string;
  role: RoleName;
  department: string;
  totpEnabled: boolean;
  active: boolean;
  lastLoginAt?: string;
}

export default function UsersManagementPage() {
  const toast = useToast();
  const [users, setUsers] = useState<ClientSafeUser[]>([]);
  const [roles, setRoles] = useState<RoleName[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({
    name: "",
    email: "",
    role: "SALES_EXECUTIVE" as RoleName,
    department: "Operations",
    password: "",
  });

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/users");
    const data = await res.json();
    if (res.ok) {
      setUsers(data.users || []);
      setRoles(data.roles || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (active) {
        if (res.ok) {
          setUsers(data.users || []);
          setRoles(data.roles || []);
        }
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(`Created user ${data.user.email}.`);
      setOpen(false);
      setDraft({ name: "", email: "", role: "SALES_EXECUTIVE", department: "Operations", password: "" });
      await load();
    } else {
      toast.error(data.error || "Failed to create user");
    }
  };

  const handlePatch = async (patch: Record<string, unknown>, msg: string) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (res.ok) {
      toast.success(msg);
      await load();
    } else {
      toast.error(data.error || "Update failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Admin Users & Role-Based Access Control (15 Roles)
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Provision staff credentials, assign RBAC roles, toggle activation, and reset 2FA enrollment.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Staff User</span>
        </button>
      </div>

      {loading ? (
        <div className="p-10 flex justify-center bg-white rounded-2xl border">
          <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">RBAC Role</th>
                  <th className="px-4 py-3">2FA</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Security Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email} • {u.department}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        aria-label={`Role for ${u.email}`}
                        onChange={(e) =>
                          void handlePatch({ id: u.id, role: e.target.value }, `Role updated for ${u.email}`)
                        }
                        className="px-2 py-1 rounded-lg border border-slate-200 text-xs bg-white"
                      >
                        {roles.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={u.totpEnabled ? "COMPLIANT" : "PENDING"} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={u.active ? "ACTIVE" : "LOST"} />
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          void handlePatch({ id: u.id, reset2fa: true }, `2FA reset & sessions revoked for ${u.email}`)
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-medium hover:bg-slate-50 cursor-pointer"
                      >
                        <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                        <span>Reset 2FA</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void handlePatch(
                            { id: u.id, active: !u.active },
                            u.active ? `Deactivated ${u.email}` : `Activated ${u.email}`
                          )
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-medium hover:bg-slate-50 cursor-pointer"
                      >
                        <ShieldOff className="w-3.5 h-3.5 text-rose-600" />
                        <span>{u.active ? "Disable" : "Enable"}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Create Staff User Account">
        <form onSubmit={handleCreate} className="space-y-4">
          <input required placeholder="Full Name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input required type="email" placeholder="Work Email" value={draft.email} onChange={(e) => setDraft({ ...draft, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <select value={draft.role} onChange={(e) => setDraft({ ...draft, role: e.target.value as RoleName })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
              {roles.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <input placeholder="Department" value={draft.department} onChange={(e) => setDraft({ ...draft, department: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <input required type="password" minLength={8} placeholder="Initial Password (min 8 chars)" value={draft.password} onChange={(e) => setDraft({ ...draft, password: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 rounded-xl border text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-emerald-700 text-white text-xs font-semibold cursor-pointer">Create User</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
