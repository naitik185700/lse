import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const email = (process.env.ADMIN_BOOTSTRAP_EMAIL || "").trim().toLowerCase();
const password = process.env.ADMIN_BOOTSTRAP_PASSWORD || "";

if (!email || password.length < 8) {
  console.error("Set ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD (min 8 chars) in admin/.env.local");
  process.exit(1);
}

const dataDir = process.env.LSE_DATA_DIR
  ? path.resolve(process.env.LSE_DATA_DIR)
  : path.resolve(process.cwd(), "..", "data");
const storePath = path.join(dataDir, "lse-store.json");

if (!fs.existsSync(storePath)) {
  console.log("Store file not yet created; it will auto-seed on first server boot with bootstrap env vars.");
  process.exit(0);
}

const db = JSON.parse(fs.readFileSync(storePath, "utf8"));
const existing = (db.users || []).find((u) => u.email.toLowerCase() === email);
const passwordHash = await bcrypt.hash(password, 12);
const now = new Date().toISOString();

if (existing) {
  existing.passwordHash = passwordHash;
  existing.active = true;
  existing.role = "SUPER_ADMIN";
  existing.updatedAt = now;
  console.log(`Updated SUPER_ADMIN credentials for ${email}`);
} else {
  db.users = db.users || [];
  db.users.push({
    id: `usr-${crypto.randomUUID()}`,
    email,
    name: "Super Administrator",
    role: "SUPER_ADMIN",
    department: "Executive & Security",
    passwordHash,
    totpEnabled: false,
    active: true,
    failedLoginAttempts: 0,
    createdAt: now,
    updatedAt: now,
  });
  console.log(`Created SUPER_ADMIN account for ${email}`);
}

fs.writeFileSync(storePath, JSON.stringify(db, null, 2), "utf8");
