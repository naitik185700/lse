import fsSync from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { createInitialDatabase } from "../seed/enterpriseSeed";
import { createInitialComCms } from "../seed/comSeed";
import type {
  AuditLogEntry,
  LeadNote,
  LeadRecord,
  LeadSource,
  LseDatabase,
  RoleName,
  SiteDomain,
  WebsiteCmsData,
} from "../types/domain";

export function resolveDataDir(): string {
  if (process.env.LSE_DATA_DIR && process.env.LSE_DATA_DIR.trim().length > 0) {
    return path.resolve(process.env.LSE_DATA_DIR.trim());
  }
  const cwd = process.cwd();
  if (fsSync.existsSync(path.join(cwd, "shared"))) {
    return path.join(cwd, "data");
  }
  if (fsSync.existsSync(path.join(cwd, "..", "shared"))) {
    return path.resolve(cwd, "..", "data");
  }
  return path.join(cwd, "data");
}

export function getStoreFilePath(): string {
  return path.join(resolveDataDir(), "lse-store.json");
}

function getLockFilePath(): string {
  return path.join(resolveDataDir(), "lse-store.lock");
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function acquireLock(): Promise<void> {
  const dir = resolveDataDir();
  await fs.mkdir(dir, { recursive: true });
  const lockPath = getLockFilePath();
  const maxAttempts = 60;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const handle = await fs.open(lockPath, "wx");
      await handle.writeFile(`${process.pid}:${Date.now()}`);
      await handle.close();
      return;
    } catch (err: unknown) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code !== "EEXIST") throw err;

      // Recover stale lock older than 12 seconds
      try {
        const stat = await fs.stat(lockPath);
        if (Date.now() - stat.mtimeMs > 12000) {
          await fs.unlink(lockPath).catch(() => {});
        }
      } catch {
        // Lock disappeared concurrently
      }
      await sleep(25 + Math.floor(Math.random() * 35));
    }
  }
  throw new Error("Timed out acquiring shared database lock.");
}

async function releaseLock(): Promise<void> {
  await fs.unlink(getLockFilePath()).catch(() => {});
}

async function readOrInitUnsafe(): Promise<LseDatabase> {
  const storePath = getStoreFilePath();
  const dir = path.dirname(storePath);
  await fs.mkdir(dir, { recursive: true });

  try {
    const raw = await fs.readFile(storePath, "utf8");
    const parsed = JSON.parse(raw) as LseDatabase;
    return parsed;
  } catch (err: unknown) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") {
      throw err;
    }
    const seed = createInitialDatabase();
    await writeAtomicUnsafe(seed);
    return seed;
  }
}

async function writeAtomicUnsafe(db: LseDatabase): Promise<void> {
  const storePath = getStoreFilePath();
  const dir = path.dirname(storePath);
  await fs.mkdir(dir, { recursive: true });
  const tmpPath = `${storePath}.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmpPath, storePath);
}

export async function readDatabase(): Promise<LseDatabase> {
  const storePath = getStoreFilePath();
  try {
    const raw = await fs.readFile(storePath, "utf8");
    return JSON.parse(raw) as LseDatabase;
  } catch {
    return mutateDatabase(async (db) => db);
  }
}

export async function mutateDatabase<T>(
  mutator: (db: LseDatabase) => Promise<T> | T
): Promise<T> {
  await acquireLock();
  try {
    const db = await readOrInitUnsafe();
    const result = await mutator(db);
    await writeAtomicUnsafe(db);
    return result;
  } finally {
    await releaseLock();
  }
}

export function appendAuditLog(
  db: LseDatabase,
  entry: Omit<AuditLogEntry, "id" | "timestamp">
): AuditLogEntry {
  const record: AuditLogEntry = {
    id: `aud-${crypto.randomUUID()}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  db.auditLogs.unshift(record);
  if (db.auditLogs.length > 1000) {
    db.auditLogs = db.auditLogs.slice(0, 1000);
  }
  return record;
}

export function parseStrictSiteDomain(value: string | null | undefined): SiteDomain | null {
  if (!value) return null;
  const trimmed = value.trim().toLowerCase();
  if (trimmed === "in" || trimmed === "com") return trimmed;
  return null;
}

export function parseAdminDomain(value: string | null | undefined): SiteDomain {
  return parseStrictSiteDomain(value) || "in";
}

export function getCmsForDomain(db: LseDatabase, domain: SiteDomain): WebsiteCmsData {
  if (domain === "com") {
    return db.comCms ?? createInitialComCms();
  }
  return db.cms;
}

export function getOrInitCmsForDomain(db: LseDatabase, domain: SiteDomain): WebsiteCmsData {
  if (domain === "com") {
    if (!db.comCms) {
      db.comCms = createInitialComCms();
    }
    return db.comCms;
  }
  return db.cms;
}

export function normalizeIndianPhone(phone: string): string {
  const digits = (phone || "").replace(/\D/g, "");
  if (digits.length >= 10) {
    return digits.slice(-10);
  }
  return digits;
}

export function parseNumericAmount(val: string | number | undefined): number {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  if (!val) return 0;
  // For range strings like "₹5,00,000 – ₹10,00,000", parse only the leading amount
  // so two numbers are never concatenated into an inflated multi-trillion figure.
  const firstSegment = String(val).split(/[-–—]/)[0] || "";
  const digits = firstSegment.replace(/[^\d.]/g, "");
  const num = Number(digits);
  return Number.isFinite(num) ? num : 0;
}

export interface CreateLeadInput {
  domain?: "in" | "com";
  fullName: string;
  phone: string;
  email?: string;
  loanType?: string;
  debtAmount?: string;
  city?: string;
  message?: string;
  source?: LeadSource;
  utmCampaign?: string;
  actorId?: string;
  actorEmail?: string;
  actorRole?: RoleName | "PUBLIC_WEB" | "WEBHOOK" | "SYSTEM";
}

function selectAutoAssignee(db: LseDatabase) {
  const cfg = db.leadDistribution;
  if (!cfg.autoAssignOnCapture || cfg.mode === "MANUAL") return null;

  const eligible = db.employees.filter(
    (emp) =>
      emp.active &&
      cfg.eligibleRoles.includes(emp.role) &&
      emp.activeAssignedLeads < Math.min(emp.dailyLeadQuota || 999, cfg.maxActiveLeadsPerAgent || 999)
  );
  if (eligible.length === 0) return null;

  if (cfg.mode === "WORKLOAD_BALANCED") {
    const sorted = [...eligible].sort((a, b) => a.activeAssignedLeads - b.activeAssignedLeads);
    return sorted[0];
  }

  const nextIndex = (cfg.lastAssignedIndex + 1) % eligible.length;
  cfg.lastAssignedIndex = nextIndex;
  return eligible[nextIndex];
}

export async function createOrMergeLead(input: CreateLeadInput): Promise<{
  lead: LeadRecord;
  isDuplicate: boolean;
}> {
  return mutateDatabase((db) => {
    const now = new Date().toISOString();
    const phoneNormalized = normalizeIndianPhone(input.phone);
    const emailNormalized = (input.email || "").trim().toLowerCase();
    const source: LeadSource = input.source || "WEBSITE_FORM";
    const incomingDomain = input.domain || "in";
    const loanType = (input.loanType || "Personal Loan").trim();
    const debtAmount = (input.debtAmount || "").trim();
    const message = (input.message || "").trim();

    const existing = db.leads.find((l) => {
      const leadDomain = l.domain || "in";
      if (leadDomain !== incomingDomain) return false;
      const phoneMatch = phoneNormalized.length >= 10 && l.phoneNormalized === phoneNormalized;
      const emailMatch =
        emailNormalized.length > 0 && l.email.trim().toLowerCase() === emailNormalized;
      return phoneMatch || emailMatch;
    });

    if (existing) {
      existing.duplicateCount += 1;
      existing.updatedAt = now;
      existing.inquiryHistory.unshift({
        timestamp: now,
        source,
        message: message || "Repeat consultation submission",
        loanType,
        debtAmount,
      });

      const repeatNote: LeadNote = {
        id: `ln-${crypto.randomUUID()}`,
        authorId: input.actorId || "system",
        authorName: input.actorEmail || "Duplicate Guard",
        note: `Repeat inquiry detected via ${source} (${loanType}${debtAmount ? ` • ${debtAmount}` : ""}). Existing assignment preserved (${existing.assignedToName || "Unassigned"}).`,
        type: "REPEAT_INQUIRY",
        createdAt: now,
      };
      existing.notes.unshift(repeatNote);

      appendAuditLog(db, {
        actorId: input.actorId || "public-web",
        actorEmail: input.actorEmail || existing.email || "visitor@loansettlementexpert.in",
        actorRole: input.actorRole || "PUBLIC_WEB",
        action: "LEAD_REPEAT_INQUIRY",
        resource: "lead",
        resourceId: existing.id,
        details: `Repeat inquiry logged for ${existing.fullName} (${existing.phoneNormalized}); active assignment unchanged.`,
        status: "SUCCESS",
      });

      return { lead: existing, isDuplicate: true };
    }

    const assignee = selectAutoAssignee(db);
    if (assignee) {
      assignee.activeAssignedLeads += 1;
    }

    const lead: LeadRecord = {
      id: `lead-${Date.now()}-${crypto.randomBytes(2).toString("hex")}`,
      domain: incomingDomain,
      fullName: input.fullName.trim(),
      phone: input.phone.trim(),
      phoneNormalized,
      email: (input.email || "").trim(),
      loanType,
      debtAmount,
      debtAmountNumeric: parseNumericAmount(debtAmount),
      city: (input.city || "").trim(),
      message,
      source,
      status: "NEW",
      assignedToId: assignee?.id,
      assignedToName: assignee?.name,
      registrationFeePaid: 0,
      registrationFeeStatus: "PENDING",
      duplicateCount: 0,
      inquiryHistory: [
        {
          timestamp: now,
          source,
          message,
          loanType,
          debtAmount,
        },
      ],
      notes: [],
      utmCampaign: input.utmCampaign,
      createdAt: now,
      updatedAt: now,
    };

    db.leads.unshift(lead);

    appendAuditLog(db, {
      actorId: input.actorId || "public-web",
      actorEmail: input.actorEmail || lead.email || "visitor@loansettlementexpert.in",
      actorRole: input.actorRole || "PUBLIC_WEB",
      action: "LEAD_CREATED",
      resource: "lead",
      resourceId: lead.id,
      details: `Created ${incomingDomain.toUpperCase()} lead ${lead.fullName} via ${source}${assignee ? `, auto-assigned to ${assignee.name}` : ""}.`,
      status: "SUCCESS",
    });

    return { lead, isDuplicate: false };
  });
}
