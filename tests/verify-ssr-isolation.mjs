import assert from "node:assert/strict";
import http from "node:http";

function requestPath(port, urlPath, headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port,
        path: urlPath,
        method: "GET",
        headers,
      },
      (res) => {
        const chunks = [];
        res.on("data", (d) => chunks.push(d));
        res.on("end", () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString("utf8"),
          });
        });
      }
    );
    req.on("error", reject);
    req.end();
  });
}

function postJson(port, urlPath, payload, headers = {}) {
  const body = JSON.stringify(payload);
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port,
        path: urlPath,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(body),
          ...headers,
        },
      },
      (res) => {
        const chunks = [];
        res.on("data", (d) => chunks.push(d));
        res.on("end", () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: Buffer.concat(chunks).toString("utf8"),
          });
        });
      }
    );
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

async function run() {
  const port = Number(process.env.STAGE_PORT || "3010");

  // 1. Unknown domain fails closed (421)
  const unknown = await requestPath(port, "/", { Host: "evil-attacker.example" });
  assert.equal(unknown.status, 421, "Unknown external host must return 421");

  // 2. .in Homepage & canonical + must-revalidate Cache-Control
  const inHome = await requestPath(port, "/", { Host: "loansettlementexpert.in" });
  assert.equal(inHome.status, 200);
  assert.match(inHome.headers["cache-control"] || "", /must-revalidate|no-store/i);
  assert.ok(inHome.body.includes('rel="canonical" href="https://loansettlementexpert.in"'));
  assert.ok(inHome.body.includes("info@loansettlementexpert.in"));
  assert.ok(inHome.body.includes("From Constant Worry to Complete Relief"));
  assert.ok(inHome.body.includes("lsa-logo.webp"));
  assert.equal(inHome.body.includes("info@loansettlementexpert.com"), false);
  assert.equal(inHome.body.includes("lse-com-logo.webp"), false);

  // 3. .com Homepage & canonical + same Zoho URL + shared brand logo + zero .in leakage
  const comHome = await requestPath(port, "/", { Host: "loansettlementexpert.com" });
  assert.equal(comHome.status, 200);
  assert.match(comHome.headers["cache-control"] || "", /must-revalidate|no-store/i);
  assert.ok(comHome.body.includes('rel="canonical" href="https://loansettlementexpert.com"'));
  assert.ok(comHome.body.includes("info@loansettlementexpert.com"));
  assert.ok(comHome.body.includes("Clear the Burden of Overdue Debt Through Lawful Settlement"));
  assert.ok(comHome.body.includes("guardianlegalsgm1/form/ConsultOurExpertsNow"));
  assert.ok(comHome.body.includes("lsa-logo.webp"));
  assert.ok(comHome.body.includes("hero-lawful-settlement.jpg"));
  assert.equal(
    comHome.body.includes("/images/hero/") || comHome.body.includes("%2Fimages%2Fhero%2F"),
    false,
    ".com HTML leaked .in hero image"
  );
  assert.equal(
    comHome.body.includes("/images/services/") || comHome.body.includes("%2Fimages%2Fservices%2F"),
    false,
    ".com HTML leaked .in service image"
  );
  assert.equal(comHome.body.includes("loansettlementexpert.in"), false, ".com HTML leaked .in");
  assert.equal(comHome.body.includes("google4e9d7969e7568ee2"), false, ".com HTML leaked .in GSC token");

  // 4. Interleaved cache isolation test (.in -> .com -> .in -> www.com)
  const inAgain = await requestPath(port, "/about", { Host: "www.loansettlementexpert.in" });
  assert.equal(inAgain.status, 200);
  assert.ok(inAgain.body.includes('href="https://loansettlementexpert.in/about"'));

  const comAbout = await requestPath(port, "/about", { Host: "www.loansettlementexpert.com" });
  assert.equal(comAbout.status, 200);
  assert.ok(comAbout.body.includes('href="https://loansettlementexpert.com/about"'));
  assert.ok(comAbout.body.includes("Why loansettlementexpert.com Exists"));
  assert.equal(comAbout.body.includes("loansettlementexpert.in"), false);

  // 5. Spoofed proxy headers on .in must NOT switch to .com in production
  const spoofed = await requestPath(port, "/?domain=com", {
    Host: "loansettlementexpert.in",
    "x-forwarded-host": "loansettlementexpert.com",
    "x-lse-site-domain": "com",
  });
  assert.equal(spoofed.status, 200);
  assert.ok(spoofed.body.includes('rel="canonical" href="https://loansettlementexpert.in"'));

  // 6. Independent Sitemaps, Robots, LLMs & GSC verification
  const inSitemap = await requestPath(port, "/sitemap.xml", { Host: "loansettlementexpert.in" });
  assert.equal(inSitemap.status, 200);
  assert.ok(inSitemap.body.includes("https://loansettlementexpert.in/services/personal-loan-settlement"));
  assert.ok(inSitemap.body.includes("https://loansettlementexpert.in/testimonials"));
  assert.equal(inSitemap.body.includes("loansettlementexpert.com"), false);

  const comSitemap = await requestPath(port, "/sitemap.xml", { Host: "loansettlementexpert.com" });
  assert.equal(comSitemap.status, 200);
  assert.ok(comSitemap.body.includes("https://loansettlementexpert.com/services/personal-loan-settlement"));
  assert.ok(comSitemap.body.includes("https://loansettlementexpert.com/services/business-loan-settlement"));
  assert.ok(comSitemap.body.includes("https://loansettlementexpert.com/services/loan-against-property-settlement"));
  assert.ok(comSitemap.body.includes("understanding-one-time-loan-settlement-rbi-framework"));
  assert.ok(comSitemap.body.includes("rbi-compromise-settlement-circular-borrower-guide"));
  assert.equal(
    comSitemap.body.includes("https://loansettlementexpert.com/testimonials"),
    false,
    ".com sitemap must omit /testimonials while testimonials are empty"
  );
  assert.equal(comSitemap.body.includes("loansettlementexpert.in"), false);

  const inRobots = await requestPath(port, "/robots.txt", { Host: "loansettlementexpert.in" });
  assert.ok(inRobots.body.includes("https://loansettlementexpert.in/sitemap.xml"));

  const comRobots = await requestPath(port, "/robots.txt", { Host: "loansettlementexpert.com" });
  assert.ok(comRobots.body.includes("https://loansettlementexpert.com/sitemap.xml"));
  assert.equal(comRobots.body.includes("loansettlementexpert.in"), false);

  const inLlms = await requestPath(port, "/llms.txt", { Host: "loansettlementexpert.in" });
  assert.equal(inLlms.status, 200);
  assert.ok(inLlms.body.includes("https://loansettlementexpert.in"));

  const comLlms = await requestPath(port, "/llms.txt", { Host: "loansettlementexpert.com" });
  assert.equal(comLlms.status, 200);
  assert.match(comLlms.headers.vary || "", /host/i);
  assert.ok(comLlms.body.includes("https://loansettlementexpert.com"));
  assert.equal(comLlms.body.includes("loansettlementexpert.in"), false);

  const inGsc = await requestPath(port, "/google4e9d7969e7568ee2.html", { Host: "loansettlementexpert.in" });
  assert.equal(inGsc.status, 200);

  const comGsc = await requestPath(port, "/google4e9d7969e7568ee2.html", { Host: "loansettlementexpert.com" });
  assert.equal(comGsc.status, 404, ".com must not serve .in Google Search Console verification file");

  // 7. Inner pages on .com + blog slug isolation + clean schema & redirect checks
  const innerRoutes = [
    "/services",
    "/services/personal-loan-settlement",
    "/services/business-loan-settlement",
    "/services/loan-against-property-settlement",
    "/testimonials",
    "/faq",
    "/blog",
    "/blog/understanding-one-time-loan-settlement-rbi-framework",
    "/blog/rbi-compromise-settlement-circular-borrower-guide",
    "/join-our-team",
    "/contact",
    "/terms-and-conditions",
    "/privacy-policy",
    "/editorial-policy",
  ];
  for (const r of innerRoutes) {
    const res = await requestPath(port, r, { Host: "loansettlementexpert.com" });
    assert.equal(res.status, 200, `.com route ${r} returned ${res.status}`);
    assert.equal(res.body.includes("loansettlementexpert.in"), false, `.com route ${r} leaked .in string`);
    assert.equal(
      res.body.includes("/images/hero/") || res.body.includes("%2Fimages%2Fhero%2F"),
      false,
      `.com route ${r} leaked .in hero image`
    );
    assert.equal(
      res.body.includes("/images/services/") || res.body.includes("%2Fimages%2Fservices%2F"),
      false,
      `.com route ${r} leaked .in service image`
    );
    assert.ok(res.body.includes("lsa-logo.webp"), `.com route ${r} missing shared brand logo`);
    if (r === "/testimonials") {
      assert.match(res.body, /name="robots"\s+content="noindex/i);
    }
    if (r.startsWith("/services/") || r.startsWith("/blog/")) {
      assert.ok(res.body.includes("BreadcrumbList"), `.com route ${r} missing BreadcrumbList JSON-LD`);
    }
  }

  // .com legacy typo URL redirects cleanly to normalized slug
  const comRedirect = await requestPath(port, "/services/loan-againest-property-settlement", {
    Host: "loansettlementexpert.com",
  });
  assert.ok(comRedirect.status === 301 || comRedirect.status === 308);
  assert.match(comRedirect.headers.location || "", /\/services\/loan-against-property-settlement$/);

  // .in-only blog slug must return 404 on .com
  const inOnlyBlogOnCom = await requestPath(port, "/blog/is-loan-settlement-legal-india", {
    Host: "loansettlementexpert.com",
  });
  assert.equal(inOnlyBlogOnCom.status, 404, ".in-only blog post must return 404 on .com");

  // 8. API host validation (unknown host 421, invalid payload 400 on .com without mutating store)
  const badApiHost = await postJson(port, "/api/contact", { fullName: "" }, { Host: "unknown.example" });
  assert.equal(badApiHost.status, 421);

  const comContactValidation = await postJson(
    port,
    "/api/contact",
    { fullName: "" },
    { Host: "loansettlementexpert.com" }
  );
  assert.equal(comContactValidation.status, 400);

  // 9. Paid Marketing LP (/lp), Thank-You (/thank-you), and /api/leads SEO + guardrails
  assert.equal(inSitemap.body.includes("/lp"), false, ".in sitemap must exclude /lp");
  assert.equal(inSitemap.body.includes("/thank-you"), false, ".in sitemap must exclude /thank-you");
  assert.equal(comSitemap.body.includes("/lp"), false, ".com sitemap must exclude /lp");
  assert.equal(comSitemap.body.includes("/thank-you"), false, ".com sitemap must exclude /thank-you");

  const inLp = await requestPath(port, "/lp", { Host: "loansettlementexpert.in" });
  assert.equal(inLp.status, 200);
  assert.match(inLp.headers["x-robots-tag"] || "", /noindex,\s*nofollow/i);
  assert.match(inLp.body, /name="robots"\s+content="noindex,\s*nofollow/i);
  assert.ok(inLp.body.includes('rel="canonical" href="https://loansettlementexpert.in/contact"'));
  assert.ok(inLp.body.includes("We do not provide loans"));
  assert.ok(inLp.body.includes("Direct Lender Payment Rule"));
  assert.ok(inLp.body.includes("Illustrative estimate only"));
  assert.ok(inLp.body.includes("+91-92203 60824"));
  assert.equal(inLp.body.includes("info@loansettlementexpert.com"), false);

  const inThankYou = await requestPath(port, "/thank-you", { Host: "loansettlementexpert.in" });
  assert.equal(inThankYou.status, 200);
  assert.match(inThankYou.headers["x-robots-tag"] || "", /noindex,\s*nofollow/i);
  assert.ok(inThankYou.body.includes("Direct Lender Payment Rule"));

  const badLeadsHost = await postJson(port, "/api/leads", { fullName: "" }, { Host: "unknown.example" });
  assert.equal(badLeadsHost.status, 421);

  const badLeadsPayload = await postJson(
    port,
    "/api/leads",
    { fullName: "Test User", phone: "123" },
    { Host: "loansettlementexpert.in" }
  );
  assert.equal(badLeadsPayload.status, 400);

  console.log("ALL MULTI-DOMAIN PRODUCTION SSR & ISOLATION CHECKS PASSED (30+ assertions)!");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
