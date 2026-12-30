# Paid Marketing Landing Page — Loan Settlement Expert (`loansettlementexpert.in`)

This module implements a dedicated, mobile-first paid-advertising landing page (`/lp`) and confirmation route (`/thank-you`) styled with the exact `loansettlementexpert.in` palette (`#0B1B28` Deep Navy, `#142B3B` Primary Navy, `#B69A6A` Champagne Gold, `#F7F8FA` Surface Slate) and wired directly to the existing official Zoho Consultation Form (`ZohoForm`).

## Routes & Key Files

- Landing Page (`src/app/(marketing)/lp/page.tsx`): Standalone distraction-free header/footer landing experience using verified `.in` brand details (`+91-92203 60824`, `info@loansettlementexpert.in`, Sector 54 Gurugram office).
- Enquiry Card (`src/components/lp/LpZohoFormCard.tsx` + `src/components/forms/ZohoForm.tsx`): Renders the exact official Zoho Form iframe with responsive height resizing (`zf_rszfm=1`), automatic UTM/click-ID passthrough, `lead_type=MARKETING`, and mandatory no-loans notice banner.
- Interactive Estimator (`src/components/lp/LpSettlementCalculator.tsx`): Non-binding unsecured debt slider (`₹1,00,000`–`₹50,00,000`, step `₹50,000`, default `₹7,50,000`) and repayment stage ratios (`0.50`, `0.60`, `0.75`) displaying an estimator summary banner above the Zoho Form when clicked.
- Thank-You Page (`src/app/(site)/thank-you/page.tsx`): Confirmation & Direct Lender Payment reminder page (`noindex, nofollow`).
- Lead API (`src/app/api/leads/route.ts` -> `src/lib/leads/submitLead.ts`): Available programmatic endpoint for external/Zoho webhooks with `Idempotency-Key` support.
- Nginx Subdomain Template (`deploy/nginx-lp-loansettlementexpert.conf`): Server block mapping `web.loansettlementexpert.in` to `:3005/lp` cleanly via `deploy/deploy-vps.sh`.

## Mandatory Borrower-Protection Guardrails

1. **No Loan Disbursement Note:** Explicitly displayed inside `#lead-form` above the Zoho Form iframe.
2. **Direct Lender Payment Rule:** Borrowers pay approved OTS amounts directly into their official lender loan/credit card account after verifying a written OTS letter on bank/NBFC letterhead — never to middlemen or personal UPI/QR accounts.
3. **No Guaranteed Waivers or Timelines:** Calculator and FAQs clarify waivers, percentages, and timelines are strictly lender-decided.
4. **Honest CIBIL Disclosure:** Clarifies settled accounts follow bureau reporting rules without instant score-repair claims.
5. **SEO Isolation:** Both `/lp` and `/thank-you` enforce `<meta name="robots" content="noindex, nofollow" />`, `X-Robots-Tag: noindex, nofollow` in `src/proxy.ts`, canonical pointing to `https://loansettlementexpert.in/contact`, and are excluded from `sitemap.xml`.

## UTM & Ad Click-ID Tracking

Supported query parameters automatically captured from `/lp?...` and forwarded directly into the embedded Zoho Form iframe URL:
- `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`
- `gclid`, `fbclid`
- Automatically appends `lead_type=MARKETING`
