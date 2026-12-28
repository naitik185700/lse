import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  getCanonicalOrigin,
  normalizeHostname,
  resolveDomainFromRequestHeaders,
  resolveSiteDomainFromHost,
} from "../src/config/domains";
import { IN_CONTENT_BUNDLE } from "../src/config/content/in";
import { COM_CONTENT_BUNDLE } from "../src/config/content/com";
import {
  createOrMergeLead,
  getCmsForDomain,
  getOrInitCmsForDomain,
  mutateDatabase,
  parseStrictSiteDomain,
  readDatabase,
} from "../shared/db/store";

test("hostname normalization strips ports, trailing dots, and casing safely", () => {
  assert.equal(normalizeHostname("LoanSettlementExpert.IN:3005."), "loansettlementexpert.in");
  assert.equal(normalizeHostname("WWW.LoanSettlementExpert.COM:443"), "www.loansettlementexpert.com");
  assert.equal(normalizeHostname("https://loansettlementexpert.com/about"), "loansettlementexpert.com");
  assert.equal(normalizeHostname("  "), "");
});

test("strict allowlist maps .in and .com hosts and rejects unknown hosts", () => {
  assert.equal(resolveSiteDomainFromHost("loansettlementexpert.in"), "in");
  assert.equal(resolveSiteDomainFromHost("www.loansettlementexpert.in"), "in");
  assert.equal(resolveSiteDomainFromHost("loansettlementexpert.com"), "com");
  assert.equal(resolveSiteDomainFromHost("www.loansettlementexpert.com"), "com");

  assert.equal(resolveSiteDomainFromHost("admin.loansettlementexpert.in"), null);
  assert.equal(resolveSiteDomainFromHost("evil-loansettlementexpert.com"), null);
  assert.equal(resolveSiteDomainFromHost("loansettlementexpert.com.attacker.in"), null);
});

test("reverse proxy resolution ignores spoofed headers and fails closed in production", () => {
  // Primary host .in must not be overridden by spoofed x-forwarded-host
  const resIn = resolveDomainFromRequestHeaders({
    hostHeader: "loansettlementexpert.in",
    forwardedHostHeader: "loansettlementexpert.com",
    trustedProxyDomainHeader: "com",
    devQueryOverride: "com",
    allowDevOverrides: false,
  });
  assert.equal(resIn.domain, "in");

  // Unknown external host in production must fail closed (domain = null)
  const resUnknown = resolveDomainFromRequestHeaders({
    hostHeader: "attacker.example.org",
    forwardedHostHeader: "loansettlementexpert.in",
    allowDevOverrides: false,
  });
  assert.equal(resUnknown.domain, null);

  // Valid .com host resolves to "com"
  const resCom = resolveDomainFromRequestHeaders({
    hostHeader: "www.loansettlementexpert.com:443",
    allowDevOverrides: false,
  });
  assert.equal(resCom.domain, "com");

  // Loopback dev override works only when allowDevOverrides=true
  const resDev = resolveDomainFromRequestHeaders({
    hostHeader: "localhost:3000",
    devQueryOverride: "com",
    allowDevOverrides: true,
  });
  assert.equal(resDev.domain, "com");

  assert.equal(getCanonicalOrigin("in"), "https://loansettlementexpert.in");
  assert.equal(getCanonicalOrigin("com"), "https://loansettlementexpert.com");
});

test("content, SEO, and llms bundles are strictly isolated between .in and .com", () => {
  assert.equal(IN_CONTENT_BUNDLE.cms.siteConfig.url, "https://loansettlementexpert.in");
  assert.equal(COM_CONTENT_BUNDLE.cms.siteConfig.url, "https://loansettlementexpert.com");
  assert.notEqual(
    IN_CONTENT_BUNDLE.cms.siteConfig.email,
    COM_CONTENT_BUNDLE.cms.siteConfig.email
  );

  // User requirement: Zoho form URL must match across .in and .com
  assert.equal(
    IN_CONTENT_BUNDLE.cms.siteConfig.zohoFormUrl,
    COM_CONTENT_BUNDLE.cms.siteConfig.zohoFormUrl
  );

  // Ensure .com bundle contains zero leakage of .in domain or .in GSC token
  const comSerialized = JSON.stringify(COM_CONTENT_BUNDLE);
  assert.equal(
    comSerialized.includes("loansettlementexpert.in"),
    false,
    ".com configuration must not reference loansettlementexpert.in"
  );
  assert.equal(
    Boolean(COM_CONTENT_BUNDLE.seo.googleSiteVerification),
    false,
    ".com must not inherit .in Google verification token"
  );

  // Ensure .com does not invent testimonials, review ratings, or unverified aggregate counts
  assert.equal(COM_CONTENT_BUNDLE.cms.testimonials.length, 0);
  assert.equal(COM_CONTENT_BUNDLE.cms.homepageSectionConfig.testimonialsEnabled, false);
  assert.equal(COM_CONTENT_BUNDLE.statsTrust.showRatingMicrodata, false);
  assert.equal(COM_CONTENT_BUNDLE.seo.jsonLdAggregateRating, undefined);

  // Ensure .in keeps original testimonials, stats, and GSC verification intact
  assert.ok(IN_CONTENT_BUNDLE.cms.testimonials.length > 0);
  assert.equal(IN_CONTENT_BUNDLE.seo.googleSiteVerification, "google4e9d7969e7568ee2");
  assert.equal(IN_CONTENT_BUNDLE.statsTrust.showRatingMicrodata, true);

  // Blog slugs must be independent between .in and .com
  const inBlogSlugs = new Set(IN_CONTENT_BUNDLE.cms.blogs.map((b) => b.slug));
  for (const comBlog of COM_CONTENT_BUNDLE.cms.blogs) {
    assert.equal(
      inBlogSlugs.has(comBlog.slug),
      false,
      `Duplicate blog slug detected on .com: ${comBlog.slug}`
    );
  }

  // Brand logo matches .in per request, while hero slides and service images remain isolated under /images/com/
  assert.equal(COM_CONTENT_BUNDLE.cms.siteConfig.logoUrl, "/images/lsa-logo.webp");
  assert.equal(
    COM_CONTENT_BUNDLE.cms.siteConfig.logoUrl,
    IN_CONTENT_BUNDLE.cms.siteConfig.logoUrl
  );
  const inImages = new Set([
    ...IN_CONTENT_BUNDLE.cms.heroSlides.map((s) => s.image),
    ...IN_CONTENT_BUNDLE.cms.services.map((s) => s.image),
  ]);
  for (const hero of COM_CONTENT_BUNDLE.cms.heroSlides) {
    assert.ok(hero.image.startsWith("/images/com/hero/"), `Expected .com hero image path, got ${hero.image}`);
    assert.equal(inImages.has(hero.image), false);
  }
  for (const svc of COM_CONTENT_BUNDLE.cms.services) {
    assert.ok(svc.image.startsWith("/images/com/services/"), `Expected .com service image path, got ${svc.image}`);
    assert.equal(inImages.has(svc.image), false);
  }
});

test("lead capture & deduplication are isolated per domain in shared persistence", async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "lse-domain-leads-"));
  const prevDataDir = process.env.LSE_DATA_DIR;
  process.env.LSE_DATA_DIR = tmpDir;

  try {
    const firstIn = await createOrMergeLead({
      domain: "in",
      fullName: "Ramesh Kumar IN",
      phone: "9810011223",
      email: "ramesh@example.in",
      loanType: "Personal Loan",
      debtAmount: "500000",
    });
    assert.equal(firstIn.isDuplicate, false);
    assert.equal(firstIn.lead.domain, "in");

    // Same phone & email on .com must NOT merge into .in's lead
    const firstCom = await createOrMergeLead({
      domain: "com",
      fullName: "Ramesh Kumar COM",
      phone: "9810011223",
      email: "ramesh@example.in",
      loanType: "Credit Card Debt",
      debtAmount: "650000",
    });
    assert.equal(firstCom.isDuplicate, false);
    assert.equal(firstCom.lead.domain, "com");
    assert.notEqual(firstCom.lead.id, firstIn.lead.id);

    // Repeat submission on .com merges cleanly ONLY into .com's lead
    const repeatCom = await createOrMergeLead({
      domain: "com",
      fullName: "Ramesh Kumar COM",
      phone: "+91 9810011223",
      email: "ramesh@example.in",
      loanType: "Credit Card Debt",
      debtAmount: "650000",
    });
    assert.equal(repeatCom.isDuplicate, true);
    assert.equal(repeatCom.lead.id, firstCom.lead.id);

    const db = await readDatabase();
    const inLeads = db.leads.filter((l) => (l.domain || "in") === "in" && l.phoneNormalized === "9810011223");
    const comLeads = db.leads.filter((l) => l.domain === "com" && l.phoneNormalized === "9810011223");
    assert.equal(inLeads.length, 1);
    assert.equal(comLeads.length, 1);
  } finally {
    if (prevDataDir === undefined) {
      delete process.env.LSE_DATA_DIR;
    } else {
      process.env.LSE_DATA_DIR = prevDataDir;
    }
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

test("shared CMS store isolates .in and .com content edits safely", async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "lse-domain-cms-"));
  const prevDataDir = process.env.LSE_DATA_DIR;
  process.env.LSE_DATA_DIR = tmpDir;

  try {
    assert.equal(parseStrictSiteDomain("in"), "in");
    assert.equal(parseStrictSiteDomain("COM"), "com");
    assert.equal(parseStrictSiteDomain("evil"), null);

    // Initialize store and mutate .com CMS tagline + blog without altering .in
    await mutateDatabase((db) => {
      delete db.comCms;
      const fallbackCom = getCmsForDomain(db, "com");
      assert.equal(fallbackCom.siteConfig.email, "info@loansettlementexpert.com");

      const comCms = getOrInitCmsForDomain(db, "com");
      comCms.siteConfig.tagline = "Custom Updated COM Tagline";
      comCms.blogs.unshift({
        id: "blog-com-custom",
        slug: "com-only-custom-update",
        title: "COM Only Custom Update",
        date: "December 28, 2026",
        excerpt: "Test excerpt",
        description: "Test desc",
        contentHtml: "<p>Test</p>",
        readTime: "3 min read",
        status: "PUBLISHED",
      });
    });

    const reloaded = await readDatabase();
    const inCms = getCmsForDomain(reloaded, "in");
    const comCms = getCmsForDomain(reloaded, "com");

    assert.equal(comCms.siteConfig.tagline, "Custom Updated COM Tagline");
    assert.notEqual(inCms.siteConfig.tagline, "Custom Updated COM Tagline");
    assert.equal(inCms.siteConfig.email, "info@loansettlementexpert.in");
    assert.equal(comCms.blogs.some((b) => b.slug === "com-only-custom-update"), true);
    assert.equal(inCms.blogs.some((b) => b.slug === "com-only-custom-update"), false);
  } finally {
    if (prevDataDir === undefined) {
      delete process.env.LSE_DATA_DIR;
    } else {
      process.env.LSE_DATA_DIR = prevDataDir;
    }
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});
