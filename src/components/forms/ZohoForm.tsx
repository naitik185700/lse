"use client";

import React, { useState, useEffect } from "react";
import { Loader2, ShieldCheck, Lock, ExternalLink } from "lucide-react";
import { SITE_CONFIG } from "@/data/siteData";

interface ZohoFormProps {
  id?: string;
  kicker?: string;
  title?: string;
  subtitle?: string;
  noticeBanner?: string;
  className?: string;
  showHeader?: boolean;
  zohoFormUrl?: string;
  extraQueryParams?: Record<string, string>;
  compact?: boolean;
}

export default function ZohoForm({
  id,
  kicker = "Official Legal Consultation",
  title = "Consult Our Experts Now",
  subtitle = "Fill out the form below and our legal debt advisors will contact you shortly to review your case.",
  noticeBanner,
  className = "",
  showHeader = true,
  zohoFormUrl,
  extraQueryParams,
  compact = false,
}: ZohoFormProps) {
  const [loading, setLoading] = useState(true);
  const [iframeHeight, setIframeHeight] = useState<number>(compact ? 540 : 1500);

  // Responsive height & fail-safe loader timeout so slow external Zoho trackers never block visibility
  useEffect(() => {
    const loaderFallback = window.setTimeout(() => {
      setLoading(false);
    }, 1800);

    if (compact) {
      return () => window.clearTimeout(loaderFallback);
    }

    const updateDimensions = () => {
      const width = typeof window !== "undefined" ? window.innerWidth : 1200;
      if (width < 640) {
        setIframeHeight(1720);
      } else if (width < 1024) {
        setIframeHeight(1580);
      } else {
        setIframeHeight(1500);
      }
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);

    // Listen for Zoho Forms iframe auto-resize postMessage when in full-height mode
    const handleMessage = (event: MessageEvent) => {
      try {
        const evntData = event.data;
        if (evntData && typeof evntData === "string" && evntData.includes("|")) {
          const parts = evntData.split("|");
          if (parts.length >= 2) {
            const height = parseInt(parts[1], 10);
            if (!isNaN(height) && height > 500) {
              setIframeHeight(height + 25);
            }
          }
        }
      } catch {
        // Silently ignore cross-origin or non-string events
      }
    };

    window.addEventListener("message", handleMessage);

    return () => {
      window.clearTimeout(loaderFallback);
      window.removeEventListener("resize", updateDimensions);
      window.removeEventListener("message", handleMessage);
    };
  }, [compact]);

  // Ensure zf_rszfm=1 and any campaign UTM parameters are appended safely
  const rawZohoUrl = zohoFormUrl || SITE_CONFIG.zohoFormUrl;
  const zohoUrl = React.useMemo(() => {
    try {
      const url = new URL(rawZohoUrl);
      url.searchParams.set("zf_rszfm", "1");
      if (extraQueryParams) {
        for (const [key, value] of Object.entries(extraQueryParams)) {
          if (value && value.trim()) {
            url.searchParams.set(key, value.trim());
          }
        }
      }
      return url.toString();
    } catch {
      return rawZohoUrl.includes("?")
        ? `${rawZohoUrl}&zf_rszfm=1`
        : `${rawZohoUrl}?zf_rszfm=1`;
    }
  }, [rawZohoUrl, extraQueryParams]);

  return (
    <div
      id={id}
      className={`bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden flex flex-col w-full min-w-0 ${className}`}
    >
      {/* Optional Top Header */}
      {showHeader && (
        <div
          className={`border-b border-slate-100 bg-slate-50/80 ${
            compact ? "p-4 sm:p-5" : "p-5 sm:p-6"
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#B69A6A] mb-1">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 flex-shrink-0" />
              <span>{kicker}</span>
            </span>
            {loading && compact && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#687482] normal-case tracking-normal">
                <Loader2 className="w-3 h-3 animate-spin text-[#B69A6A]" />
                <span>Connecting...</span>
              </span>
            )}
          </div>
          <h2
            className={`font-bold text-[#142B3B] ${
              compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
            }`}
          >
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-xs sm:text-sm text-[#687482] leading-relaxed">
              {subtitle}
            </p>
          )}
          {noticeBanner && (
            <div className="mt-2.5 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-medium text-amber-950 leading-snug">
              {noticeBanner}
            </div>
          )}
        </div>
      )}

      {/* Zoho Form Iframe Container */}
      <div
        className={`relative w-full bg-white ${
          compact
            ? "h-[480px] sm:h-[540px] lg:h-[580px] overflow-y-auto"
            : "flex-1 overflow-hidden"
        }`}
      >
        {loading && !compact && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/95 z-10 p-6 text-center min-h-[360px]">
            <Loader2 className="w-8 h-8 animate-spin text-[#B69A6A] mb-3" />
            <p className="text-sm font-semibold text-[#142B3B]">
              Loading Official Zoho Consultation Portal...
            </p>
            <p className="text-xs text-[#687482] mt-1">
              Encrypted end-to-end direct connection
            </p>
          </div>
        )}

        <iframe
          src={zohoUrl}
          title="Consult Our Experts Now - Loan Settlement Expert"
          scrolling={compact ? "yes" : "no"}
          className={`w-full border-0 block ${compact ? "h-full" : "transition-all duration-300"}`}
          style={
            compact
              ? { width: "100%", height: "100%", border: "none", display: "block" }
              : {
                  height: `${iframeHeight}px`,
                  width: "100%",
                  border: "none",
                  overflow: "hidden",
                  display: "block",
                }
          }
          onLoad={() => setLoading(false)}
          allow="camera; microphone; autoplay; encrypted-media"
        />
      </div>

      {/* Footer Security Badge */}
      <div className="px-4 sm:px-5 py-2.5 sm:py-3 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#687482]">
        <span className="flex items-center gap-1.5 font-medium text-[#263443]">
          <Lock className="w-3.5 h-3.5 text-[#B69A6A] flex-shrink-0" />
          <span>100% Confidential • Direct Zoho Portal</span>
        </span>
        {compact ? (
          <a
            href={zohoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#142B3B] hover:text-[#B69A6A] underline underline-offset-2"
          >
            <span>Open Full Form</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        ) : (
          <span className="text-slate-400 font-medium">SSL Encrypted</span>
        )}
      </div>
    </div>
  );
}
