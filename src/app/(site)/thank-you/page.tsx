import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Phone, ShieldAlert, ArrowRight, FileCheck2 } from "lucide-react";
import { getSiteConfig } from "@/lib/get-site-config";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { cms } = await getSiteConfig();
  const cfg = cms.siteConfig;

  return {
    title: `Case Review Request Received | ${cfg.name}`,
    description: `Thank you for contacting ${cfg.name}. Our confidential debt resolution team will connect with you shortly.`,
    robots: {
      index: false,
      follow: false,
      googleBot: {
        index: false,
        follow: false,
      },
    },
    alternates: {
      canonical: `${cfg.url}/contact`,
    },
  };
}

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const [{ cms }, resolvedParams] = await Promise.all([
    getSiteConfig(),
    searchParams,
  ]);
  const cfg = cms.siteConfig;
  const referenceId = typeof resolvedParams?.ref === "string" ? resolvedParams.ref.trim() : "";

  return (
    <section className="py-14 sm:py-20 bg-[#F7F8FA] min-h-[75vh] flex items-center">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-8">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-[#B69A6A]/15 border border-[#B69A6A]/40 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9 text-[#142B3B]" aria-hidden="true" />
            </div>

            <p className="text-xs font-bold uppercase tracking-wider text-[#B69A6A]">
              Confidential Case Enquiry Received
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#142B3B] tracking-tight">
              Thank You — Your Case Review Request Is Logged
            </h1>
            <p className="text-sm sm:text-base text-[#687482] max-w-xl mx-auto leading-relaxed">
              An advisor from {cfg.name} will contact you on your provided mobile number during consultation hours ({cfg.consultationHours || "Mon – Sat: 9:30 AM – 6:30 PM"}) to review your unsecured loan situation confidentially.
            </p>

            {referenceId ? (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-medium text-[#263443]">
                <FileCheck2 className="w-4 h-4 text-[#B69A6A]" aria-hidden="true" />
                <span>Reference ID: <strong className="text-[#142B3B]">{referenceId}</strong></span>
              </div>
            ) : null}
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 sm:p-5 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-xs sm:text-sm text-amber-950 leading-relaxed space-y-1">
              <p className="font-bold">Mandatory Borrower Safety Reminder (Direct Lender Payment Rule)</p>
              <p>
                We do not provide loans, and we never ask you to transfer your loan settlement principal to any individual, agent UPI ID, or personal QR code. Always verify an official written OTS sanction letter on lender letterhead first, then pay strictly into your bank or NBFC loan/credit card account.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-base font-bold text-[#142B3B]">What Happens Next</h2>
            <ol className="space-y-2.5 text-sm text-[#687482] list-decimal pl-5">
              <li>
                <strong className="text-[#142B3B]">Keep basic details ready:</strong> Approximate principal/total due, lender name(s), and any recent written notices or recovery call recordings if facing harassment.
              </li>
              <li>
                <strong className="text-[#142B3B]">Confidential feasibility evaluation:</strong> Your case reviewer will clarify whether structured One-Time Settlement, restructuring, or formal RBI CMS/grievance escalation fits best — with honest CIBIL reporting disclosures.
              </li>
              <li>
                <strong className="text-[#142B3B]">Immediate harassment help?</strong> Call our advisory desk directly right away.
              </li>
            </ol>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <a
              href={`tel:${cfg.phoneRaw}`}
              className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-md bg-[#142B3B] hover:bg-[#0B1B28] text-white font-semibold text-sm px-5 py-3 transition-colors"
            >
              <Phone className="w-4 h-4 text-[#B69A6A]" aria-hidden="true" />
              <span>Call Advisory Helpline ({cfg.phone})</span>
            </a>

            <Link
              href="/services"
              className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-md bg-[#B69A6A] hover:bg-[#A38756] text-[#0B1B28] font-semibold text-sm px-5 py-3 transition-colors"
            >
              <span>Explore Settlement Services</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
