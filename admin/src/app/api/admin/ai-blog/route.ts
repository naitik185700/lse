import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { appendAuditLog, getOrInitCmsForDomain, mutateDatabase } from "@shared/db/store";
import type { BlogPost, SiteDomain } from "@shared/types/domain";
import { requireApiAuth } from "@/lib/auth";
import { resolveAdminApiDomain } from "@/lib/cmsDomain";

export async function POST(request: Request) {
  const auth = await requireApiAuth(request, "blog:write");
  if (!auth.ok) return auth.response;

  const body = (await request.json()) as {
    domain?: SiteDomain;
    topic?: string;
    targetKeyword?: string;
    tone?: string;
    saveAsDraft?: boolean;
  };

  const domainRes = resolveAdminApiDomain(request, body.domain);
  if (!domainRes.ok) return domainRes.response;
  const domain = domainRes.domain;
  const brandHost = domain === "com" ? "loansettlementexpert.com" : "loansettlementexpert.in";

  const topic = (body.topic || "").trim();
  const targetKeyword = (body.targetKeyword || topic).trim();
  if (!topic) {
    return NextResponse.json({ error: "Topic is required." }, { status: 400 });
  }

  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  let generatedTitle = `${topic}: Complete Borrower Rights & RBI Settlement Guide (2026)`;
  let generatedDescription = `Understand ${targetKeyword} under Indian banking law and RBI Fair Practices Code. Learn legal steps, documentation, and harassment protection.`;
  let contentHtml = "";
  let providerUsed: "OPENAI" | "TEMPLATE_FALLBACK" = "TEMPLATE_FALLBACK";

  if (openAiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.4,
          messages: [
            {
              role: "system",
              content:
                "You are a senior Indian banking legal editor for Loan Settle Experts. Write compliant, factual HTML blog articles citing RBI Fair Practices Code without making unlawful guarantees. Return JSON with keys: title, metaDescription, contentHtml.",
            },
            {
              role: "user",
              content: `Write an educational legal article for ${brandHost} on "${topic}" targeting keyword "${targetKeyword}" in a ${body.tone || "reassuring legal-advisory"} tone.`,
            },
          ],
          response_format: { type: "json_object" },
        }),
        signal: AbortSignal.timeout(20000),
      });

      if (res.ok) {
        const json = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const rawContent = json.choices?.[0]?.message?.content;
        if (rawContent) {
          const parsed = JSON.parse(rawContent) as {
            title?: string;
            metaDescription?: string;
            contentHtml?: string;
          };
          if (parsed.title) generatedTitle = parsed.title;
          if (parsed.metaDescription) generatedDescription = parsed.metaDescription;
          if (parsed.contentHtml) {
            contentHtml = parsed.contentHtml;
            providerUsed = "OPENAI";
          }
        }
      }
    } catch {
      // Fall back to structured legal brief template
    }
  }

  if (!contentHtml) {
    contentHtml = `<h2>Overview: ${topic}</h2>
<p>Borrowers across India facing severe financial hardship should understand how <strong>${targetKeyword}</strong> fits within Reserve Bank of India (RBI) Fair Practices Code and statutory civil remedies.</p>
<h2>Key RBI Safeguards for Borrowers</h2>
<ul>
<li>Recovery communication is restricted strictly to 8:00 AM – 7:00 PM IST.</li>
<li>Third-party disclosure to friends, family, or employers is prohibited.</li>
<li>Every valid compromise settlement must be documented via an official bank sanction letter and followed by a No Dues Certificate (NOC).</li>
</ul>
<h2>Step-by-Step Action Plan</h2>
<ol>
<li>Compile loan statements, default history, and documented hardship proof (job loss, medical bills, or business downturn).</li>
<li>Preserve call logs and written messages if any collection agent uses intimidation.</li>
<li>Seek structured legal representation with Loan Settle Experts to negotiate lawful written closure.</li>
</ol>`;
  }

  const slug = topic
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);

  let savedDraft: BlogPost | null = null;
  if (body.saveAsDraft !== false) {
    savedDraft = await mutateDatabase((db) => {
      const targetCms = getOrInitCmsForDomain(db, domain);
      const uniqueSlug = targetCms.blogs.some((b) => b.slug === slug)
        ? `${slug}-${Date.now().toString().slice(-4)}`
        : slug;

      const draft: BlogPost = {
        id: `blog-${crypto.randomUUID().slice(0, 8)}`,
        slug: uniqueSlug,
        title: generatedTitle,
        date: new Date().toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        }),
        excerpt: generatedDescription,
        description: generatedDescription,
        contentHtml,
        readTime: "6 min read",
        status: "DRAFT",
        authorName: auth.user.name,
        targetKeyword,
        seoScore: 88,
        updatedAt: new Date().toISOString(),
      };

      targetCms.blogs.unshift(draft);
      appendAuditLog(db, {
        actorId: auth.user.id,
        actorEmail: auth.user.email,
        actorRole: auth.user.role,
        action: "AI_BLOG_DRAFT_GENERATED",
        resource: `blog.${domain}`,
        resourceId: draft.slug,
        details: `[${domain.toUpperCase()}] Generated AI draft "${draft.title}" via ${providerUsed}.`,
        status: "SUCCESS",
      });
      return draft;
    });
  }

  return NextResponse.json({
    domain,
    providerUsed,
    openAiConfigured: Boolean(openAiKey),
    draft: savedDraft,
    generated: {
      title: generatedTitle,
      description: generatedDescription,
      contentHtml,
      slug,
    },
  });
}
