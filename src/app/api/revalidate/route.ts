import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

const ALLOWED_TAGS = new Set([
  "cms",
  "cms:in",
  "cms:com",
  "services",
  "blogs",
  "redirects",
  "calculator",
  "seo",
]);

export async function POST(request: Request) {
  const expectedSecret = process.env.REVALIDATION_SECRET;
  if (!expectedSecret || expectedSecret.length < 16) {
    return NextResponse.json(
      { success: false, message: "Revalidation secret is not configured." },
      { status: 500 }
    );
  }

  const headerSecret = request.headers.get("x-revalidate-secret") || "";
  const authHeader = request.headers.get("authorization") || "";
  const bearerSecret = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const provided = headerSecret || bearerSecret;

  if (!provided || !timingSafeEqualString(provided, expectedSecret)) {
    return NextResponse.json(
      { success: false, message: "Unauthorized revalidation request." },
      { status: 401 }
    );
  }

  let body: { tags?: string[]; paths?: string[] } = {};
  try {
    body = (await request.json()) as { tags?: string[]; paths?: string[] };
  } catch {
    body = {};
  }

  const requestedTags = Array.isArray(body.tags) && body.tags.length > 0
    ? body.tags.filter((t) => ALLOWED_TAGS.has(t))
    : Array.from(ALLOWED_TAGS);

  for (const tag of requestedTags) {
    revalidateTag(tag, { expire: 0 });
  }

  revalidatePath("/", "layout");
  revalidatePath("/services");
  revalidatePath("/blog");
  revalidatePath("/faq");
  revalidatePath("/testimonials");
  revalidatePath("/about");
  revalidatePath("/sitemap.xml");

  if (Array.isArray(body.paths)) {
    for (const p of body.paths) {
      if (typeof p === "string" && p.startsWith("/")) {
        revalidatePath(p);
      }
    }
  }

  return NextResponse.json({
    success: true,
    revalidatedTags: requestedTags,
    timestamp: new Date().toISOString(),
  });
}
