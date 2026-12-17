import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { appendAuditLog, mutateDatabase, readDatabase } from "@shared/db/store";
import type { BlogPost, BlogWorkflowStatus } from "@shared/types/domain";
import { requireApiAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { triggerPublicRevalidation } from "@/lib/revalidatePublic";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "blog:read");
  if (!auth.ok) return auth.response;

  const db = await readDatabase();
  return NextResponse.json({ blogs: db.cms.blogs });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(request, "blog:write");
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as Partial<BlogPost>;
  if (!body.title?.trim() || !body.slug?.trim()) {
    return NextResponse.json({ error: "Title and slug are required." }, { status: 400 });
  }

  const desiredStatus: BlogWorkflowStatus = body.status || "DRAFT";
  if (desiredStatus === "PUBLISHED" && !hasPermission(auth.user.role, "blog:approve")) {
    return NextResponse.json(
      { error: "Only editors/approvers with blog:approve can publish directly." },
      { status: 403 }
    );
  }

  const created = await mutateDatabase((db) => {
    const now = new Date().toISOString();
    const cleanSlug = body.slug!
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (db.cms.blogs.some((b) => b.slug === cleanSlug)) {
      throw new Error(`A blog post with slug "${cleanSlug}" already exists.`);
    }

    const post: BlogPost = {
      id: `blog-${crypto.randomUUID().slice(0, 8)}`,
      slug: cleanSlug,
      title: body.title!.trim(),
      date:
        body.date ||
        new Date().toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }),
      excerpt: body.excerpt?.trim() || body.description?.trim() || "",
      description: body.description?.trim() || body.excerpt?.trim() || "",
      contentHtml: body.contentHtml || "<p>Draft article content.</p>",
      readTime: body.readTime || "5 min read",
      status: desiredStatus,
      authorName: body.authorName || auth.user.name,
      reviewerName: desiredStatus === "PUBLISHED" ? auth.user.name : body.reviewerName,
      targetKeyword: body.targetKeyword || "",
      seoScore: body.seoScore || 85,
      updatedAt: now,
    };

    db.cms.blogs.unshift(post);
    db.cms.lastPublishedAt = now;

    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "BLOG_CREATED",
      resource: "blog",
      resourceId: post.slug,
      details: `Created blog "${post.title}" with status ${post.status}.`,
      status: "SUCCESS",
    });

    return post;
  });

  const revalidation = await triggerPublicRevalidation(
    ["blogs", "cms"],
    ["/blog", `/blog/${created.slug}`]
  );

  return NextResponse.json({ blog: created, revalidation }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(request, "blog:write");
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as Partial<BlogPost> & { originalSlug?: string };
  const targetSlug = body.originalSlug || body.slug;
  if (!targetSlug) {
    return NextResponse.json({ error: "Blog slug is required." }, { status: 400 });
  }

  if (
    (body.status === "APPROVED" || body.status === "PUBLISHED") &&
    !hasPermission(auth.user.role, "blog:approve")
  ) {
    return NextResponse.json(
      { error: "Forbidden: blog:approve permission required to approve or publish posts." },
      { status: 403 }
    );
  }

  const updated = await mutateDatabase((db) => {
    const idx = db.cms.blogs.findIndex((b) => b.slug === targetSlug || b.id === body.id);
    if (idx === -1) return null;
    const now = new Date().toISOString();
    const prev = db.cms.blogs[idx];
    db.cms.blogs[idx] = {
      ...prev,
      ...body,
      slug: body.slug || prev.slug,
      reviewerName:
        body.status === "APPROVED" || body.status === "PUBLISHED"
          ? auth.user.name
          : prev.reviewerName,
      updatedAt: now,
    };
    db.cms.lastPublishedAt = now;

    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "BLOG_UPDATED",
      resource: "blog",
      resourceId: db.cms.blogs[idx].slug,
      details: `Updated blog "${db.cms.blogs[idx].title}" (status=${db.cms.blogs[idx].status || "PUBLISHED"}).`,
      status: "SUCCESS",
    });

    return db.cms.blogs[idx];
  });

  if (!updated) {
    return NextResponse.json({ error: "Blog post not found." }, { status: 404 });
  }

  const revalidation = await triggerPublicRevalidation(
    ["blogs", "cms"],
    ["/blog", `/blog/${updated.slug}`]
  );

  return NextResponse.json({ blog: updated, revalidation });
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(request, "blog:approve");
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug") || "";
  if (!slug) {
    return NextResponse.json({ error: "slug query param required." }, { status: 400 });
  }

  const deleted = await mutateDatabase((db) => {
    const idx = db.cms.blogs.findIndex((b) => b.slug === slug);
    if (idx === -1) return false;
    const [removed] = db.cms.blogs.splice(idx, 1);
    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "BLOG_DELETED",
      resource: "blog",
      resourceId: slug,
      details: `Deleted blog "${removed.title}".`,
      status: "SUCCESS",
    });
    return true;
  });

  if (!deleted) {
    return NextResponse.json({ error: "Blog post not found." }, { status: 404 });
  }

  const revalidation = await triggerPublicRevalidation(["blogs", "cms"], ["/blog", `/blog/${slug}`]);
  return NextResponse.json({ success: true, revalidation });
}
