"use client";

import React, { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";
import type { SiteDomain } from "@shared/types/domain";

const STORAGE_KEY = "lse_admin_active_domain";
const DOMAIN_EVENT = "lse-admin-domain-change";

interface AdminDomainContextValue {
  domain: SiteDomain;
  setDomain: (next: SiteDomain) => void;
}

const AdminDomainContext = createContext<AdminDomainContextValue>({
  domain: "in",
  setDomain: () => {},
});

function readStoredDomain(): SiteDomain {
  if (typeof window === "undefined") return "in";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "in" || saved === "com") return saved;
  } catch {
    // Ignore storage read errors
  }
  return "in";
}

function subscribeDomain(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(DOMAIN_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(DOMAIN_EVENT, handler);
  };
}

export function AdminDomainProvider({ children }: { children: React.ReactNode }) {
  const domain = useSyncExternalStore<SiteDomain>(
    subscribeDomain,
    readStoredDomain,
    () => "in"
  );

  const setDomain = useCallback((next: SiteDomain) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      window.dispatchEvent(new Event(DOMAIN_EVENT));
    } catch {
      // Ignore storage write errors
    }
  }, []);

  useEffect(() => {
    try {
      const fromUrl = new URLSearchParams(window.location.search)
        .get("domain")
        ?.trim()
        .toLowerCase();
      if ((fromUrl === "in" || fromUrl === "com") && fromUrl !== readStoredDomain()) {
        setDomain(fromUrl);
      }
    } catch {
      // Ignore URL parsing errors
    }
  }, [setDomain]);

  return (
    <AdminDomainContext.Provider value={{ domain, setDomain }}>
      {children}
    </AdminDomainContext.Provider>
  );
}

export function useAdminDomain() {
  return useContext(AdminDomainContext);
}
