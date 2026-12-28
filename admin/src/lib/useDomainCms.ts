"use client";

import { useCallback, useEffect, useState } from "react";
import type { SiteDomain, WebsiteCmsData } from "@shared/types/domain";
import { useAdminDomain } from "@/components/providers/AdminDomainProvider";
import { useToast } from "@/components/ui/ToastProvider";

export function useDomainCms() {
  const { domain, setDomain } = useAdminDomain();
  const toast = useToast();
  const [cms, setCms] = useState<WebsiteCmsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadForDomain = useCallback(
    async (targetDomain: SiteDomain) => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/cms?domain=${targetDomain}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load CMS data");
        setCms(data.cms);
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : "Failed to load CMS");
      } finally {
        setLoading(false);
      }
    },
    [toast]
  );

  useEffect(() => {
    let active = true;
    void (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/cms?domain=${domain}`);
        const data = await res.json();
        if (active && res.ok) {
          setCms(data.cms);
        } else if (active && !res.ok) {
          toast.error(data.error || "Failed to load CMS");
        }
      } catch (err: unknown) {
        if (active) {
          toast.error(err instanceof Error ? err.message : "Failed to load CMS");
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [domain, toast]);

  const saveSection = useCallback(
    async (
      section: keyof WebsiteCmsData,
      data: unknown,
      options?: { revalidationPaths?: string[]; successMessage?: string }
    ): Promise<WebsiteCmsData | null> => {
      setSaving(true);
      try {
        const res = await fetch(`/api/admin/cms?domain=${domain}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            domain,
            section,
            data,
            revalidationPaths: options?.revalidationPaths || [],
          }),
        });
        const out = await res.json();
        if (!res.ok) throw new Error(out.error || "Save failed");
        setCms(out.cms);
        toast.success(
          options?.successMessage ||
            (out.revalidation?.revalidated
              ? `Saved for .${domain.toUpperCase()} & revalidated public cache!`
              : `Saved to shared .${domain.toUpperCase()} CMS store.`)
        );
        return out.cms as WebsiteCmsData;
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : "Save failed");
        return null;
      } finally {
        setSaving(false);
      }
    },
    [domain, toast]
  );

  return {
    domain,
    setDomain,
    cms,
    setCms,
    loading,
    saving,
    saveSection,
    reload: () => loadForDomain(domain),
  };
}
