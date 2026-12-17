import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase, readDatabase } from "@shared/db/store";
import type { VoiceAiCallLog, VoiceAiConfig } from "@shared/types/domain";
import { requireApiAuth } from "@/lib/auth";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "voice_ai:manage");
  if (!auth.ok) return auth.response;

  const db = await readDatabase();
  return NextResponse.json({
    config: db.voiceAiConfig,
    logs: db.voiceAiLogs,
  });
}

export async function PUT(request: Request) {
  const auth = await requireApiAuth(request, "voice_ai:manage");
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as Partial<VoiceAiConfig>;
  const config = await mutateDatabase((db) => {
    db.voiceAiConfig = {
      ...db.voiceAiConfig,
      ...body,
      updatedAt: new Date().toISOString(),
    };
    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "VOICE_AI_CONFIG_UPDATED",
      resource: "voiceAi",
      details: `Updated Voice AI (${db.voiceAiConfig.assistantName}, enabled=${db.voiceAiConfig.enabled}).`,
      status: "SUCCESS",
    });
    return db.voiceAiConfig;
  });

  return NextResponse.json({ config });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(request, "voice_ai:manage");
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as Partial<VoiceAiCallLog>;
  const log = await mutateDatabase((db) => {
    const item: VoiceAiCallLog = {
      id: `vai-${crypto.randomUUID().slice(0, 8)}`,
      callerPhone: body.callerPhone || "9800000000",
      callerName: body.callerName || "Inbound Caller",
      durationSec: Number(body.durationSec) || 60,
      intentDetected: body.intentDetected || "NEW_SETTLEMENT_INQUIRY",
      handedOverToHuman: Boolean(body.handedOverToHuman),
      assignedAgent: body.assignedAgent,
      transcriptSummary: body.transcriptSummary || "Logged Voice AI handover call.",
      createdAt: new Date().toISOString(),
    };
    db.voiceAiLogs.unshift(item);
    return item;
  });

  return NextResponse.json({ log }, { status: 201 });
}
