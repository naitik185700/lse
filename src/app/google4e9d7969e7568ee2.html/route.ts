import { NextResponse } from "next/server";
import { getSiteDomain } from "@/lib/get-site-domain";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const domain = await getSiteDomain();
    // Preserve Google Search Console HTML verification strictly for .in only
    if (domain !== "in") {
      return new NextResponse("Not Found", {
        status: 404,
        headers: { Vary: "Host" },
      });
    }

    return new NextResponse(
      "google-site-verification: google4e9d7969e7568ee2.html",
      {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "public, max-age=0, must-revalidate",
          Vary: "Host",
        },
      }
    );
  } catch {
    return new NextResponse("Not Found", { status: 404 });
  }
}
