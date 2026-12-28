function requireSecret(name: string, minLength = 16): string {
  const val = process.env[name]?.trim();
  if (!val || val.length < minLength) {
    throw new Error(
      `CRITICAL SECURITY ERROR: Environment variable ${name} must be configured (minimum ${minLength} characters).`
    );
  }
  return val;
}

export function getSessionSecret(): string {
  return requireSecret("SESSION_SECRET", 32);
}

export function getTotpEncryptionKey(): string {
  return requireSecret("TOTP_ENCRYPTION_KEY", 32);
}

export function getDocumentSigningSecret(): string {
  return requireSecret("DOCUMENT_SIGNING_SECRET", 32);
}

export function getRevalidationSecret(): string {
  return requireSecret("REVALIDATION_SECRET", 16);
}

export function getZohoWebhookSecret(): string {
  return requireSecret("ZOHO_WEBHOOK_SECRET", 16);
}

export function getCronSecret(): string {
  return requireSecret("CRON_SECRET", 16);
}

export function getPublicSiteUrl(domain: "in" | "com" = "in"): string {
  if (domain === "com") {
    const comUrl = process.env.PUBLIC_COM_SITE_URL?.trim();
    if (comUrl) return comUrl.replace(/\/+$/, "");
  }
  return (process.env.PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export function getPublicDisplayUrls(): { in: string; com: string } {
  const inUrl = getPublicSiteUrl("in");
  const explicitCom = process.env.PUBLIC_COM_SITE_URL?.trim().replace(/\/+$/, "");
  if (explicitCom) {
    return { in: inUrl, com: explicitCom };
  }
  if (/loansettlementexpert\.in/i.test(inUrl)) {
    return { in: inUrl, com: inUrl.replace(/loansettlementexpert\.in/i, "loansettlementexpert.com") };
  }
  if (inUrl.includes("localhost") || inUrl.includes("127.0.0.1")) {
    return { in: inUrl, com: "http://localhost:3012" };
  }
  return { in: inUrl, com: "https://loansettlementexpert.com" };
}

export function getSecurityPostureSnapshot() {
  const check = (name: string, min = 16) => {
    const val = process.env[name]?.trim();
    return Boolean(val && val.length >= min);
  };

  return {
    nodeEnv: process.env.NODE_ENV || "development",
    sessionSecretConfigured: check("SESSION_SECRET", 32),
    totpKeyConfigured: check("TOTP_ENCRYPTION_KEY", 32),
    documentSigningSecretConfigured: check("DOCUMENT_SIGNING_SECRET", 32),
    revalidationSecretConfigured: check("REVALIDATION_SECRET", 16),
    zohoWebhookSecretConfigured: check("ZOHO_WEBHOOK_SECRET", 16),
    cronSecretConfigured: check("CRON_SECRET", 16),
    openAiConfigured: check("OPENAI_API_KEY", 10),
    zohoPollerEnabled: process.env.ENABLE_ZOHO_POLLER === "true",
    publicSiteUrl: getPublicSiteUrl(),
  };
}
