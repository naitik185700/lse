import QRCode from "qrcode";
import { NextResponse } from "next/server";
import { readDatabase } from "@shared/db/store";
import { signTempAuthToken, verifyTempAuthToken } from "@/lib/auth";
import { buildOtpAuthUri, generateBase32Secret } from "@/lib/totp";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { tempToken?: string };
    const verified = verifyTempAuthToken(body.tempToken);

    if (!verified || verified.purpose !== "totp_setup") {
      return NextResponse.json(
        { error: "Invalid or expired 2FA setup token. Please sign in again." },
        { status: 401 }
      );
    }

    const db = await readDatabase();
    const user = db.users.find((u) => u.id === verified.uid && u.active);
    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    if (user.totpEnabled && user.totpSecretEncrypted) {
      return NextResponse.json(
        { error: "2FA is already enabled on this account." },
        { status: 400 }
      );
    }

    const secretBase32 = generateBase32Secret(20);
    const otpAuthUri = buildOtpAuthUri(user.email, secretBase32, "Loan Settle Experts");
    const qrDataUrl = await QRCode.toDataURL(otpAuthUri, {
      width: 240,
      margin: 2,
      color: { dark: "#064E3B", light: "#FFFFFF" },
    });

    const boundToken = signTempAuthToken({
      uid: user.id,
      email: user.email,
      purpose: "totp_setup",
      pendingSecret: secretBase32,
    });

    return NextResponse.json({
      qrDataUrl,
      manualSecret: secretBase32,
      otpAuthUri,
      tempToken: boundToken,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to initialize 2FA setup.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
