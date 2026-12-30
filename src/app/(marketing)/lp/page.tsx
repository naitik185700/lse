import React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import {
  CheckCircle2,
  ChevronDown,
  Landmark,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Scale,
} from "lucide-react";
import { getSiteConfig } from "@/lib/get-site-config";
import "@/components/lp/lp-styles.css";
import {
  HERO_BENEFITS,
  LP_CONFIG,
  LP_FAQS,
  MAJOR_LENDERS_COVERED,
  PROCESS_STEPS,
  TRUST_PILLS,
  UTM_PARAM_KEYS,
} from "@/components/lp/lpConfig";
import LpZohoFormCard from "@/components/lp/LpZohoFormCard";
import LpSettlementCalculator from "@/components/lp/LpSettlementCalculator";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { cms } = await getSiteConfig();
  const cfg = cms.siteConfig;

  return {
    title: `Free Loan Settlement Case Review | ${cfg.name}`,
    description:
      "Confidential borrower protection & legal debt resolution consultation for overdue personal loans, credit cards, and recovery harassment across India.",
    robots: {
      index: false,
      follow: false,
      googleBot: {
        index: false,
        follow: false,
        noimageindex: true,
      },
    },
    alternates: {
      canonical: `${cfg.url}/contact`,
    },
    openGraph: {
      title: `Free Loan Settlement Case Review | ${cfg.name}`,
      description:
        "Speak with our debt resolution advisory team for legal clarity on One-Time Settlement (OTS), RBI recovery rules, and lender negotiations.",
      url: `${cfg.url}/contact`,
      siteName: cfg.name,
      images: [
        {
          url: cfg.logoUrl || LP_CONFIG.logoPath,
          width: 240,
          height: 60,
          alt: cfg.name,
        },
      ],
    },
  };
}

export default async function PaidMarketingLandingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ cms }, resolvedSearchParams] = await Promise.all([
    getSiteConfig(),
    searchParams,
  ]);
  const cfg = cms.siteConfig;

  const initialQueryParams: Record<string, string> = {
    lead_type: "MARKETING",
  };
  for (const key of UTM_PARAM_KEYS) {
    const raw = resolvedSearchParams?.[key];
    const str = Array.isArray(raw) ? raw[0] : raw;
    if (typeof str === "string" && str.trim()) {
      initialQueryParams[key] = str.trim().slice(0, 120);
    }
  }

  const officialName = cfg.name || LP_CONFIG.brandName;
  const officialPhone = cfg.phone || LP_CONFIG.officialPhone;
  const officialPhoneRaw = cfg.phoneRaw || LP_CONFIG.officialPhoneRaw;
  const officialEmail = cfg.email || LP_CONFIG.officialEmail;
  const officialAddress = cfg.address || LP_CONFIG.officialAddress;
  const officialUrl = cfg.url || LP_CONFIG.liveOrigin;
  const zohoUrl = cfg.zohoFormUrl || LP_CONFIG.zohoFormUrl;
  const logoSrc = cfg.logoUrl || LP_CONFIG.logoPath;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#263443] overflow-x-clip">
      {/* Warm DNS + TLS connections to Zoho immediately during HTML parsing */}
      <link rel="dns-prefetch" href="https://forms.zohopublic.in" />
      <link rel="preconnect" href="https://forms.zohopublic.in" />
      <link rel="dns-prefetch" href="https://static.zohocdn.com" />
      <link rel="preconnect" href="https://static.zohocdn.com" crossOrigin="anonymous" />

      {/* A. Sticky Top Header matching loansettlementexpert.in */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
        <div className="bg-[#0B1B28] text-slate-200 text-[11px] sm:text-xs border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-2">
            <span className="truncate font-medium">
              {LP_CONFIG.headerTagline}
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[#B69A6A] font-semibold flex-shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>RBI Fair Practices Aligned</span>
            </span>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <a
              href={officialUrl}
              className="flex-shrink-0 inline-flex items-center focus-visible:outline-2 focus-visible:outline-[#B69A6A] rounded"
              aria-label={`${officialName} Home`}
            >
              <Image
                src={logoSrc}
                alt={officialName}
                width={200}
                height={50}
                priority
                className="h-8 sm:h-10 w-auto object-contain object-left"
              />
            </a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <a
              href={`tel:${officialPhoneRaw}`}
              className="hidden sm:inline-flex min-h-[44px] items-center gap-2 px-4 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-[#142B3B] text-xs sm:text-sm font-semibold transition-colors"
            >
              <Phone className="w-4 h-4 text-[#B69A6A]" aria-hidden="true" />
              <span>Call {officialPhone}</span>
            </a>

            <a
              href="#lead-form"
              className="inline-flex min-h-[44px] items-center justify-center px-3.5 sm:px-5 py-2 rounded-md bg-[#142B3B] hover:bg-[#0B1B28] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
            >
              Free Case Review
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* B. Split Hero Section + Compact Contained Zoho Form */}
        <section
          aria-labelledby="lp-hero-heading"
          className="relative bg-[#0B1B28] text-white py-6 sm:py-12 lg:py-16 overflow-hidden"
        >
          {/* Ambient Brand Navy & Gold Glow matching HeroSlider.tsx */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0B1B28] via-[#102435] to-[#142B3B] pointer-events-none" />
          <div className="absolute top-12 left-8 w-80 h-80 bg-[#B69A6A]/15 rounded-full blur-3xl pointer-events-none" />

          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-start">
              {/* Left Hero Copy */}
              <div className="lg:col-span-6 min-w-0 space-y-4 sm:space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-slate-100 text-[11px] sm:text-xs font-semibold tracking-wide max-w-full">
                  <ShieldCheck className="w-4 h-4 text-[#B69A6A] flex-shrink-0" aria-hidden="true" />
                  <span className="truncate">RBI Fair Practices Aligned • 100% Confidential</span>
                </div>

                <h1
                  id="lp-hero-heading"
                  className="text-2xl sm:text-4xl lg:text-[2.5rem] font-extrabold tracking-tight leading-[1.18] text-white"
                >
                  Overwhelmed by Unsecured Loan Debt or Recovery Calls? Get Legal Clarity First.
                </h1>

                <p className="text-sm sm:text-base lg:text-lg text-slate-200 leading-relaxed max-w-xl">
                  Speak privately with {officialName} advisors for structured One-Time Settlement (OTS) guidance on overdue personal loans, credit cards, and digital loan app harassment across India.
                </p>

                <ul className="space-y-2.5 sm:space-y-3.5 pt-0.5">
                  {HERO_BENEFITS.map((benefit) => (
                    <li key={benefit.title} className="flex items-start gap-2.5 sm:gap-3">
                      <CheckCircle2
                        className="w-4 h-4 sm:w-5 sm:h-5 text-[#B69A6A] flex-shrink-0 mt-1"
                        aria-hidden="true"
                      />
                      <p className="text-xs sm:text-sm lg:text-base text-slate-200 leading-relaxed">
                        <strong className="font-semibold text-white">{benefit.title}:</strong>{" "}
                        {benefit.description}
                      </p>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-2 pt-1">
                  {TRUST_PILLS.map((pill) => (
                    <span
                      key={pill}
                      className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-[11px] sm:text-xs font-semibold text-slate-100"
                    >
                      <Scale className="w-3.5 h-3.5 text-[#B69A6A]" aria-hidden="true" />
                      <span>{pill}</span>
                    </span>
                  ))}
                </div>

                <div className="pt-1 hidden sm:flex items-center gap-3">
                  <a
                    href={`tel:${officialPhoneRaw}`}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-[#B69A6A] hover:bg-[#A38756] text-[#0B1B28] font-semibold text-sm px-5 py-3 shadow-sm transition-colors"
                  >
                    <Phone className="w-4 h-4" aria-hidden="true" />
                    <span>Call Direct Helpline: {officialPhone}</span>
                  </a>
                </div>
              </div>

              {/* Right Column Compact Contained Zoho Form */}
              <div className="lg:col-span-6 min-w-0 w-full">
                <LpZohoFormCard
                  zohoFormUrl={zohoUrl}
                  initialQueryParams={initialQueryParams}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Compliance Trust Strip: Direct Lender Payment Rule */}
        <section
          aria-label="Direct Lender Payment Rule"
          className="bg-[#142B3B] text-slate-100 border-y border-slate-800 py-3.5 sm:py-4"
        >
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex items-start sm:items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#B69A6A] flex-shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
              <p className="leading-relaxed">
                <strong className="text-white font-semibold">Direct Lender Payment Rule:</strong>{" "}
                Pay any approved One-Time Settlement (OTS) strictly into your official bank or NBFC loan/card account after verifying an official letterhead OTS sanction letter — never to middlemen or personal UPI/QR IDs.
              </p>
            </div>
          </div>
        </section>

        {/* C. Interactive Illustrative Settlement Estimator */}
        <LpSettlementCalculator />

        {/* D. 3-Step Process Cards */}
        <section
          id="process"
          aria-labelledby="lp-process-heading"
          className="py-12 sm:py-20 bg-white"
        >
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
              <p className="text-xs font-bold uppercase tracking-wider text-[#B69A6A]">
                Structured Legal Resolution Workflow
              </p>
              <h2
                id="lp-process-heading"
                className="mt-2 text-xl sm:text-3xl font-bold text-[#142B3B] tracking-tight"
              >
                How Borrowers Move From Harassment to Lawful Closure
              </h2>
              <div className="w-20 h-1 bg-[#B69A6A] mx-auto mt-3 rounded-full" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              {PROCESS_STEPS.map((step) => (
                <article
                  key={step.stepNumber}
                  className="rounded-2xl border border-slate-200 bg-[#F7F8FA] p-5 sm:p-7 flex flex-col justify-between gap-4 hover:border-[#B69A6A] transition-colors"
                >
                  <div>
                    <span className="inline-block text-xs font-extrabold tracking-wider text-[#142B3B] bg-[#142B3B]/10 border border-[#142B3B]/20 px-3 py-1 rounded-full">
                      {step.stepNumber}
                    </span>
                    <h3 className="mt-3.5 text-base sm:text-lg font-bold text-[#142B3B]">{step.title}</h3>
                    <p className="mt-2 text-xs sm:text-sm text-[#687482] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* E. Major Banks & NBFCs Covered */}
        <section
          aria-labelledby="lp-lenders-heading"
          className="py-10 sm:py-16 bg-[#F7F8FA] border-y border-slate-200"
        >
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#687482]">
              <Landmark className="w-4 h-4 text-[#B69A6A]" aria-hidden="true" />
              <span>Lender Representation Experience</span>
            </div>
            <h2
              id="lp-lenders-heading"
              className="mt-2 text-xl sm:text-2xl font-bold text-[#142B3B]"
            >
              Major Banks &amp; NBFCs Covered
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-[#687482] max-w-2xl mx-auto">
              Advisory support across leading scheduled commercial banks, card issuers, and NBFCs (subject strictly to individual lender settlement policies).
            </p>

            <ul className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              {MAJOR_LENDERS_COVERED.map((lender) => (
                <li
                  key={lender}
                  className="px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-white border border-slate-200 shadow-xs text-xs sm:text-sm font-semibold text-[#142B3B]"
                >
                  {lender}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* F. Common Borrower Questions (FAQ Accordion) */}
        <section
          id="faq"
          aria-labelledby="lp-faq-heading"
          className="py-12 sm:py-20 bg-white"
        >
          <div className="max-w-3xl mx-auto px-3.5 sm:px-6 lg:px-8">
            <div className="text-center mb-8 sm:mb-10">
              <p className="text-xs font-bold uppercase tracking-wider text-[#B69A6A]">
                Clear Disclosures &amp; Borrower Rights
              </p>
              <h2
                id="lp-faq-heading"
                className="mt-2 text-xl sm:text-3xl font-bold text-[#142B3B] tracking-tight"
              >
                Common Borrower Questions
              </h2>
              <div className="w-20 h-1 bg-[#B69A6A] mx-auto mt-3 rounded-full" />
            </div>

            <div className="space-y-3">
              {LP_FAQS.map((item, idx) => (
                <details
                  key={item.id}
                  open={idx === 0}
                  className="lp-faq-details group rounded-2xl border border-slate-200 bg-[#F7F8FA] open:bg-white open:border-[#B69A6A] transition-colors"
                >
                  <summary className="w-full min-h-[54px] px-4 sm:px-5 py-3.5 sm:py-4 flex items-center justify-between gap-3 cursor-pointer text-left font-semibold text-xs sm:text-base text-[#142B3B] select-none">
                    <span>{item.question}</span>
                    <ChevronDown
                      className="lp-faq-chevron w-5 h-5 text-[#687482] flex-shrink-0"
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 text-xs sm:text-sm text-[#687482] leading-relaxed border-t border-slate-100">
                    {item.answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* G. Dedicated Landing Page Footer */}
      <footer className="bg-[#0B1B28] text-slate-300 pt-10 pb-24 md:pb-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start">
            <div className="md:col-span-5 space-y-3">
              <div className="bg-white/95 px-2.5 py-1.5 rounded-lg inline-block">
                <Image
                  src={logoSrc}
                  alt={officialName}
                  width={180}
                  height={45}
                  className="h-8 w-auto object-contain object-left"
                />
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {officialName} provides structured debt settlement advisory and borrower rights guidance for distressed retail borrowers across India.
              </p>
            </div>

            <div className="md:col-span-4 space-y-2.5 text-xs sm:text-sm">
              <h2 className="text-sm font-semibold text-white">Verified Contact Details</h2>
              <div className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-[#B69A6A] flex-shrink-0 mt-0.5" aria-hidden="true" />
                <a
                  href={`tel:${officialPhoneRaw}`}
                  className="text-white hover:text-[#B69A6A] font-medium"
                >
                  {officialPhone}
                </a>
              </div>
              <div className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-[#B69A6A] flex-shrink-0 mt-0.5" aria-hidden="true" />
                <a
                  href={`mailto:${officialEmail}`}
                  className="text-slate-200 hover:text-[#B69A6A] break-all"
                >
                  {officialEmail}
                </a>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#B69A6A] flex-shrink-0 mt-0.5" aria-hidden="true" />
                <span>{officialAddress}</span>
              </div>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-xs sm:text-sm">
              <h2 className="text-sm font-semibold text-white">Official Policies</h2>
              <ul className="space-y-2">
                <li>
                  <a
                    href={officialUrl}
                    className="hover:text-[#B69A6A] underline-offset-4 hover:underline"
                  >
                    Main Website ({officialUrl.replace(/^https?:\/\//, "")})
                  </a>
                </li>
                <li>
                  <a
                    href={`${officialUrl}/services`}
                    className="hover:text-[#B69A6A] underline-offset-4 hover:underline"
                  >
                    Eligibility &amp; Services
                  </a>
                </li>
                <li>
                  <a
                    href={`${officialUrl}/privacy-policy`}
                    className="hover:text-[#B69A6A] underline-offset-4 hover:underline"
                  >
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a
                    href={`${officialUrl}/terms-and-conditions`}
                    className="hover:text-[#B69A6A] underline-offset-4 hover:underline"
                  >
                    Terms &amp; Conditions
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4 text-xs text-slate-300 leading-relaxed space-y-1.5">
            <p className="font-semibold text-white">Important Independent Advisory Disclaimer:</p>
            <p>
              {officialName} is an independent financial advisory and debt resolution consultancy. We are not a bank, NBFC, lending app, law firm, RBI-authorized/RBI-certified entity, or government body, and we do not provide loans or disburse funds. One-Time Settlement (OTS) eligibility, waivers, and timelines are governed strictly by your lender&apos;s policies, and settled accounts are reported to credit bureaus (such as CIBIL/Experian) in line with bureau and lender rules without promises of instant credit repair.
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile-Only Sticky Bottom Action Bar */}
      <nav
        aria-label="Quick Contact Actions"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur border-t border-slate-200 px-3 py-2 flex items-center gap-2.5 shadow-[0_-4px_16px_rgba(0,0,0,0.08)]"
      >
        <a
          href={`tel:${officialPhoneRaw}`}
          className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white text-[#142B3B] text-sm font-semibold"
        >
          <Phone className="w-4 h-4 text-[#B69A6A]" aria-hidden="true" />
          <span>Call Now</span>
        </a>
        <a
          href="#lead-form"
          className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-md bg-[#142B3B] text-white text-sm font-semibold shadow-sm"
        >
          <span>Free Review</span>
        </a>
      </nav>
    </div>
  );
}
