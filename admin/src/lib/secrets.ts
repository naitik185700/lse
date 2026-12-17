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

export function getPublicSiteUrl(): string {
  return (process.env.PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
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
