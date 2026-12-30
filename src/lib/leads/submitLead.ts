import { NextResponse } from "next/server";
import { createOrMergeLead, normalizeIndianPhone } from "@shared/db/store";
import type { LeadSource } from "@shared/types/domain";
import { getSiteConfigForDomain } from "@/lib/get-site-config";
import { getSiteDomain } from "@/lib/get-site-domain";

interface CachedLeadResponse {
  expiresAt: number;
  body: Record<string, unknown>;
  status: number;
}

const IDEMPOTENCY_TTL_MS = 10 * 60 * 1000;
const MAX_IDEMPOTENCY_ENTRIES = 2000;

declare global {
  var __lseLeadIdempotencyCache: Map<string, CachedLeadResponse> | undefined;
}

function getIdempotencyCache(): Map<string, CachedLeadResponse> {
  if (!globalThis.__lseLeadIdempotencyCache) {
    globalThis.__lseLeadIdempotencyCache = new Map<string, CachedLeadResponse>();
  }
  return globalThis.__lseLeadIdempotencyCache;
}

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, maxLen);
}

/**
 * Computes an allowlisted CORS origin header only for known production domains,
 * dedicated LP subdomains, or local dev origins (never wildcard `*`).
 */
export function resolveAllowedCorsOrigin(request: Request): string | null {
  const origin = request.headers.get("origin");
  if (!origin) return null;

  try {
    const parsed = new URL(origin);
    const host = parsed.hostname.toLowerCase();
    const isAllowedProd =
      parsed.protocol === "https:" &&
      (host === "loansettlementexpert.in" ||
        host === "www.loansettlementexpert.in" ||
        host.endsWith(".loansettlementexpert.in") ||
        host === "loansettlementexpert.com" ||
        host === "www.loansettlementexpert.com");

    const isAllowedDev =
      process.env.NODE_ENV !== "production" &&
      (host === "localhost" || host === "127.0.0.1");

    if (isAllowedProd || isAllowedDev) {
      return parsed.origin;
    }
  } catch {
    return null;
  }

  return null;
}

export function buildLeadCorsHeaders(request: Request): HeadersInit {
  const allowedOrigin = resolveAllowedCorsOrigin(request);
  if (!allowedOrigin) return {};
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Idempotency-Key",
    Vary: "Origin",
  };
}

function buildCampaignAttribution(rawBody: Record<string, unknown>): {
  combinedUtm: string | undefined;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmTerm: string;
  utmContent: string;
  gclid: string;
  fbclid: string;
  leadType: string;
} {
  const utmSource = cleanStr(rawBody.utm_source ?? rawBody.utmSource, 100);
  const utmMedium = cleanStr(rawBody.utm_medium ?? rawBody.utmMedium, 100);
  const utmCampaign = cleanStr(rawBody.utm_campaign ?? rawBody.utmCampaign, 120);
  const utmTerm = cleanStr(rawBody.utm_term ?? rawBody.utmTerm, 120);
  const utmContent = cleanStr(rawBody.utm_content ?? rawBody.utmContent, 120);
  const gclid = cleanStr(rawBody.gclid, 150);
  const fbclid = cleanStr(rawBody.fbclid, 150);
  const leadType = cleanStr(rawBody.lead_type ?? rawBody.leadType, 40).toUpperCase();

  const parts: string[] = [];
  if (utmCampaign) parts.push(utmCampaign);
  if (utmSource) parts.push(`src:${utmSource}`);
  if (utmMedium) parts.push(`med:${utmMedium}`);
  if (utmTerm) parts.push(`term:${utmTerm}`);
  if (utmContent) parts.push(`cnt:${utmContent}`);
  if (gclid) parts.push(`gclid:${gclid}`);
  if (fbclid) parts.push(`fbclid:${fbclid}`);
  if (leadType) parts.push(`type:${leadType}`);

  return {
    combinedUtm: parts.length > 0 ? parts.join(" | ").slice(0, 320) : undefined,
    utmSource,
    utmMedium,
    utmCampaign,
    utmTerm,
    utmContent,
    gclid,
    fbclid,
    leadType,
  };
}

export async function handleLeadSubmission(
  request: Request,
  options: {
    defaultSource: LeadSource;
    cors?: boolean;
  }
): Promise<NextResponse> {
  const responseHeaders = options.cors ? buildLeadCorsHeaders(request) : {};

  try {
    let domain: "in" | "com";
    try {
      domain = await getSiteDomain();
    } catch {
      return NextResponse.json(
        { success: false, message: "Unconfigured domain host." },
        { status: 421, headers: responseHeaders }
      );
    }

    let body: Record<string, unknown>;
    try {
      const parsed = await request.json();
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return NextResponse.json(
          { success: false, message: "Invalid request payload." },
          { status: 400, headers: responseHeaders }
        );
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, message: "Malformed JSON request body." },
        { status: 400, headers: responseHeaders }
      );
    }

    // Honeypot check: silently absorb automated bot noise without polluting CRM
    const honeypot = cleanStr(body.companyWebsite ?? body.websiteUrl, 120);
    if (honeypot) {
      return NextResponse.json(
        {
          success: true,
          domain,
          leadId: `ignored-${Date.now()}`,
          isDuplicate: false,
          redirectUrl: "/thank-you",
          message: "Your consultation request has been submitted successfully.",
        },
        { status: 200, headers: responseHeaders }
      );
    }

    // Check Idempotency-Key cache before mutating the store
    const rawIdemKey = cleanStr(
      request.headers.get("idempotency-key") ?? body.idempotencyKey,
      128
    );
    const cacheKey = rawIdemKey ? `${domain}:${rawIdemKey}` : "";
    const cache = getIdempotencyCache();
    const nowMs = Date.now();

    if (cacheKey) {
      const cached = cache.get(cacheKey);
      if (cached && cached.expiresAt > nowMs) {
        return NextResponse.json(cached.body, {
          status: cached.status,
          headers: responseHeaders,
        });
      }
      if (cached) {
        cache.delete(cacheKey);
      }
    }

    const site = await getSiteConfigForDomain(domain);
    const fullName = cleanStr(body.fullName ?? body.name, 120);
    const rawPhone = cleanStr(body.phone ?? body.mobile, 32);
    const email = cleanStr(body.email, 160);
    const loanType = cleanStr(body.loanType, 80) || "Personal Loan";
    const debtAmount = cleanStr(body.debtAmount, 80);
    const city = cleanStr(body.city, 80);
    const rawMessage = cleanStr(body.message, 1200);
    const repaymentStatus = cleanStr(body.repaymentStatus, 100);
    const attribution = buildCampaignAttribution(body);

    if (!fullName) {
      return NextResponse.json(
        { success: false, message: "Full name is required." },
        { status: 400, headers: responseHeaders }
      );
    }

    const cleanPhone = normalizeIndianPhone(rawPhone);
    if (cleanPhone.length < 10) {
      return NextResponse.json(
        { success: false, message: "Valid 10-digit phone number is required." },
        { status: 400, headers: responseHeaders }
      );
    }

    const source: LeadSource =
      attribution.leadType === "MARKETING" ? "CAMPAIGN" : options.defaultSource;

    const noteParts: string[] = [];
    if (repaymentStatus) noteParts.push(`Repayment Stage: ${repaymentStatus}`);
    if (rawMessage) noteParts.push(rawMessage);

    const defaultVisitorEmail =
      domain === "com"
        ? "visitor@loansettlementexpert.com"
        : "visitor@loansettlementexpert.in";

    const { lead, isDuplicate } = await createOrMergeLead({
      domain,
      fullName,
      phone: cleanPhone,
      email,
      loanType,
      debtAmount,
      city,
      message: noteParts.join(" | "),
      source,
      utmCampaign: attribution.combinedUtm,
      actorId: `public-web-${domain}`,
      actorEmail: email || defaultVisitorEmail,
      actorRole: "PUBLIC_WEB",
    });

    // Strict domain-isolated webhook routing so .in and .com destinations never mix
    const webhookUrl =
      domain === "com"
        ? process.env.CRM_WEBHOOK_URL_COM || process.env.LEAD_WEBHOOK_URL_COM
        : process.env.CRM_WEBHOOK_URL_IN ||
          process.env.CRM_WEBHOOK_URL ||
          process.env.LEAD_WEBHOOK_URL;

    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            leadId: lead.id,
            domain,
            siteName: site.cms.siteConfig.name,
            siteUrl: site.cms.siteConfig.url,
            contactEmail: site.cms.siteConfig.email,
            isDuplicate,
            fullName: lead.fullName,
            phone: lead.phoneNormalized,
            email: lead.email,
            loanType: lead.loanType,
            debtAmount: lead.debtAmount,
            city: lead.city,
            message: lead.message,
            source: `LoanSettlementExpert (${domain.toUpperCase()})`,
            leadType: attribution.leadType || "WEBSITE",
            utm_source: attribution.utmSource || undefined,
            utm_medium: attribution.utmMedium || undefined,
            utm_campaign: attribution.utmCampaign || undefined,
            utm_term: attribution.utmTerm || undefined,
            utm_content: attribution.utmContent || undefined,
            gclid: attribution.gclid || undefined,
            fbclid: attribution.fbclid || undefined,
            timestamp: new Date().toISOString(),
          }),
        });
      } catch (err) {
        console.error("Webhook forwarding error:", err);
      }
    }

    const successPayload = {
      success: true,
      domain,
      leadId: lead.id,
      isDuplicate,
      redirectUrl: "/thank-you",
      message: "Your consultation request has been submitted successfully.",
    };

    if (cacheKey) {
      if (cache.size >= MAX_IDEMPOTENCY_ENTRIES) {
        const oldestKey = cache.keys().next().value;
        if (oldestKey) cache.delete(oldestKey);
      }
      cache.set(cacheKey, {
        expiresAt: nowMs + IDEMPOTENCY_TTL_MS,
        body: successPayload,
        status: 200,
      });
    }

    return NextResponse.json(successPayload, {
      status: 200,
      headers: responseHeaders,
    });
  } catch (error) {
    console.error("Error processing lead form:", error);
    return NextResponse.json(
      { success: false, message: "An unexpected error occurred. Please try again." },
      { status: 500, headers: responseHeaders }
    );
  }
}
