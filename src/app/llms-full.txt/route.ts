import { NextResponse } from "next/server";
import { getSiteConfig } from "@/lib/get-site-config";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const bundle = await getSiteConfig();
    return new NextResponse(bundle.llmsFullTxt, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
        Vary: "Host",
      },
    });
  } catch {
    return new NextResponse("Not Found", { status: 404 });
  }
}
