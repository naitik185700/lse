import crypto from "node:crypto";
import { NextResponse } from "next/server";
import {
  appendAuditLog,
  getCmsForDomain,
  getOrInitCmsForDomain,
  mutateDatabase,
  readDatabase,
} from "@shared/db/store";
import type { BlogPost, BlogWorkflowStatus, SiteDomain } from "@shared/types/domain";
import { requireApiAuth } from "@/lib/auth";
import { resolveAdminApiDomain } from "@/lib/cmsDomain";
import { hasPermission } from "@/lib/rbac";
import { triggerPublicRevalidation } from "@/lib/revalidatePublic";

export async function GET(request: Request) {
  const auth = await requireApiAuth(request, "blog:read");
  if (!auth.ok) return auth.response;

  const domainRes = resolveAdminApiDomain(request);
  if (!domainRes.ok) return domainRes.response;

  const db = await readDatabase();
  const cms = getCmsForDomain(db, domainRes.domain);
  return NextResponse.json({ domain: domainRes.domain, blogs: cms.blogs });
}

export async function POST(request: Request) {
  const auth = await requireApiAuth(request, "blog:write");
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as Partial<BlogPost> & { domain?: SiteDomain };
  const domainRes = resolveAdminApiDomain(request, body.domain);
  if (!domainRes.ok) return domainRes.response;
  const domain = domainRes.domain;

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
    const targetCms = getOrInitCmsForDomain(db, domain);
    const cleanSlug = body.slug!
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (targetCms.blogs.some((b) => b.slug === cleanSlug)) {
      throw new Error(`A blog post with slug "${cleanSlug}" already exists on .${domain}.`);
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

    targetCms.blogs.unshift(post);
    targetCms.lastPublishedAt = now;

    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "BLOG_CREATED",
      resource: `blog.${domain}`,
      resourceId: post.slug,
      details: `[${domain.toUpperCase()}] Created blog "${post.title}" with status ${post.status}.`,
      status: "SUCCESS",
    });

    return post;
  });

  const revalidation = await triggerPublicRevalidation(
    ["blogs", "cms"],
    ["/blog", `/blog/${created.slug}`],
    domain
  );

  return NextResponse.json({ domain, blog: created, revalidation }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireApiAuth(request, "blog:write");
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as Partial<BlogPost> & {
    originalSlug?: string;
    domain?: SiteDomain;
  };
  const domainRes = resolveAdminApiDomain(request, body.domain);
  if (!domainRes.ok) return domainRes.response;
  const domain = domainRes.domain;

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
    const targetCms = getOrInitCmsForDomain(db, domain);
    const idx = targetCms.blogs.findIndex((b) => b.slug === targetSlug || b.id === body.id);
    if (idx === -1) return null;
    const now = new Date().toISOString();
    const prev = targetCms.blogs[idx];
    const { domain: _ignoredDomain, originalSlug: _ignoredOriginal, ...patchFields } = body;
    void _ignoredDomain;
    void _ignoredOriginal;

    targetCms.blogs[idx] = {
      ...prev,
      ...patchFields,
      slug: body.slug || prev.slug,
      reviewerName:
        body.status === "APPROVED" || body.status === "PUBLISHED"
          ? auth.user.name
          : prev.reviewerName,
      updatedAt: now,
    };
    targetCms.lastPublishedAt = now;

    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "BLOG_UPDATED",
      resource: `blog.${domain}`,
      resourceId: targetCms.blogs[idx].slug,
      details: `[${domain.toUpperCase()}] Updated blog "${targetCms.blogs[idx].title}" (status=${targetCms.blogs[idx].status || "PUBLISHED"}).`,
      status: "SUCCESS",
    });

    return targetCms.blogs[idx];
  });

  if (!updated) {
    return NextResponse.json({ error: "Blog post not found." }, { status: 404 });
  }

  const revalidation = await triggerPublicRevalidation(
    ["blogs", "cms"],
    ["/blog", `/blog/${updated.slug}`],
    domain
  );

  return NextResponse.json({ domain, blog: updated, revalidation });
}

export async function DELETE(request: Request) {
  const auth = await requireApiAuth(request, "blog:approve");
  if (!auth.ok) return auth.response;

  const domainRes = resolveAdminApiDomain(request);
  if (!domainRes.ok) return domainRes.response;
  const domain = domainRes.domain;

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug") || "";
  if (!slug) {
    return NextResponse.json({ error: "slug query param required." }, { status: 400 });
  }

  const deleted = await mutateDatabase((db) => {
    const targetCms = getOrInitCmsForDomain(db, domain);
    const idx = targetCms.blogs.findIndex((b) => b.slug === slug);
    if (idx === -1) return false;
    const [removed] = targetCms.blogs.splice(idx, 1);
    appendAuditLog(db, {
      actorId: auth.user.id,
      actorEmail: auth.user.email,
      actorRole: auth.user.role,
      action: "BLOG_DELETED",
      resource: `blog.${domain}`,
      resourceId: slug,
      details: `[${domain.toUpperCase()}] Deleted blog "${removed.title}".`,
      status: "SUCCESS",
    });
    return true;
  });

  if (!deleted) {
    return NextResponse.json({ error: "Blog post not found." }, { status: 404 });
  }

  const revalidation = await triggerPublicRevalidation(
    ["blogs", "cms"],
    ["/blog", `/blog/${slug}`],
    domain
  );
  return NextResponse.json({ success: true, domain, revalidation });
}
