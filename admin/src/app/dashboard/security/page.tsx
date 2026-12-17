"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Lock, ShieldAlert, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import type { RevokedSessionRecord } from "@shared/types/domain";
import { useToast } from "@/components/ui/ToastProvider";

interface SecurityPosture {
  nodeEnv: string;
  sessionSecretConfigured: boolean;
  totpKeyConfigured: boolean;
  documentSigningSecretConfigured: boolean;
  revalidationSecretConfigured: boolean;
  zohoWebhookSecretConfigured: boolean;
  cronSecretConfigured: boolean;
  openAiConfigured: boolean;
  zohoPollerEnabled: boolean;
  publicSiteUrl: string;
}

export default function SecurityControlPage() {
  const toast = useToast();
  const [posture, setPosture] = useState<SecurityPosture | null>(null);
  const [revoked, setRevoked] = useState<RevokedSessionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/security");
    const data = await res.json();
    if (res.ok) {
      setPosture(data.posture);
      setRevoked(data.revokedSessions || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      const res = await fetch("/api/admin/security");
      const data = await res.json();
      if (active) {
        if (res.ok) {
          setPosture(data.posture);
          setRevoked(data.revokedSessions || []);
        }
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleGlobalRevoke = async () => {
    const res = await fetch("/api/admin/security", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "REVOKE_ALL_SESSIONS" }),
    });
    const data = await res.json();
    if (res.ok) {
      toast.info(data.message);
      await load();
    }
  };

  if (loading || !posture) {
    return (
      <div className="p-12 flex justify-center">
        <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
      </div>
    );
  }

  const checks: Array<[string, boolean]> = [
    ["SESSION_SECRET (HMAC-SHA256)", posture.sessionSecretConfigured],
    ["TOTP_ENCRYPTION_KEY (AES-256-GCM)", posture.totpKeyConfigured],
    ["DOCUMENT_SIGNING_SECRET", posture.documentSigningSecretConfigured],
    ["REVALIDATION_SECRET", posture.revalidationSecretConfigured],
    ["ZOHO_WEBHOOK_SECRET", posture.zohoWebhookSecretConfigured],
    ["CRON_SECRET", posture.cronSecretConfigured],
    ["OPENAI_API_KEY (Optional AI Studio)", posture.openAiConfigured],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Security & Session Revocation Center
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Restricted to SUPER_ADMIN. Fail-closed secret posture, CSP headers, and global session revocation.
          </p>
        </div>
        <button
          type="button"
          onClick={handleGlobalRevoke}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-semibold cursor-pointer"
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Revoke All Active Sessions</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">Cryptographic Secret Posture</h2>
          </div>
          <div className="space-y-2 text-xs">
            {checks.map(([label, ok]) => (
              <div key={label} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <span className="font-medium text-slate-800">{label}</span>
                {ok ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Configured
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                    <AlertTriangle className="w-3.5 h-3.5" /> Unset
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Server-Side Session Revocation Log</h2>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {revoked.length === 0 ? (
              <p className="text-xs text-slate-400">No revoked sessions recorded yet.</p>
            ) : (
              revoked.map((r, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <p className="font-semibold text-slate-900">{r.reason}</p>
                  <p className="text-slate-500">
                    By {r.revokedBy} • {new Date(r.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
