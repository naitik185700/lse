import crypto from "node:crypto";
import { getDocumentSigningSecret } from "./secrets";

export function createSignedDocumentParams(
  docId: string,
  ttlSeconds = 300
): { exp: number; sig: string; url: string } {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${docId}:${exp}`;
  const sig = crypto
    .createHmac("sha256", getDocumentSigningSecret())
    .update(payload)
    .digest("base64url");

  return {
    exp,
    sig,
    url: `/api/admin/documents/${encodeURIComponent(docId)}/download?exp=${exp}&sig=${encodeURIComponent(sig)}`,
  };
}

export function verifySignedDocumentParams(
  docId: string,
  expParam: string | null,
  sigParam: string | null
): boolean {
  if (!expParam || !sigParam) return false;
  const exp = Number(expParam);
  if (!Number.isFinite(exp) || exp <= Math.floor(Date.now() / 1000)) {
    return false;
  }

  let secret: string;
  try {
    secret = getDocumentSigningSecret();
  } catch {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${docId}:${exp}`)
    .digest("base64url");

  const bufA = Buffer.from(sigParam);
  const bufB = Buffer.from(expected);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
