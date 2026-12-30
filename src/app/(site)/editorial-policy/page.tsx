import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, FileCheck, CheckCircle2, Scale, Users, Award, ChevronRight, Lock } from "lucide-react";
import ConsultationCta from "@/components/home/ConsultationCta";
import { getSiteConfig } from "@/lib/get-site-config";

export async function generateMetadata(): Promise<Metadata> {
  const { cms, pageCopy } = await getSiteConfig();
  return {
    title: pageCopy.editorialPolicyPage.metaTitle,
    description: pageCopy.editorialPolicyPage.metaDescription,
    alternates: {
      canonical: `${cms.siteConfig.url}/editorial-policy`,
    },
    openGraph: {
      title: pageCopy.editorialPolicyPage.metaTitle,
      description: pageCopy.editorialPolicyPage.metaDescription,
      url: `${cms.siteConfig.url}/editorial-policy`,
    },
  };
}

export default async function EditorialPolicyPage() {
  const { cms, pageCopy } = await getSiteConfig();
  const cfg = cms.siteConfig;
  const copy = pageCopy.editorialPolicyPage;

  return (
    <div className="bg-white">
      {/* Breadcrumbs */}
      <div className="bg-slate-100 border-b border-slate-200 py-3 text-xs text-[#687482]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2">
          <Link href="/" className="hover:text-[#142B3B]">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-semibold text-[#142B3B]">Editorial Policy</span>
        </div>
      </div>

      {/* Hero Header */}
      <section className="bg-gradient-to-r from-[#0B1B28] to-[#142B3B] text-white py-16 sm:py-20 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs text-[#B69A6A] border border-white/15 mb-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{copy.badge}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              {copy.heading}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">
              {copy.intro}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                Last Updated:{" "}
                <time dateTime={copy.lastUpdatedIso} className="font-semibold text-white">
                  {copy.lastUpdatedDisplay}
                </time>
              </span>
              <span>•</span>
              <span>
                Originally Published:{" "}
                <time dateTime={copy.publishedIso}>{copy.publishedDisplay}</time>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Policy Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-12">
        {/* 1. Core Mission */}
        <section className="space-y-4 border-b border-slate-100 pb-10">
          <div className="flex items-center gap-2 text-[#B69A6A]">
            <Scale className="w-5 h-5" />
            <h2 className="text-2xl font-bold text-[#142B3B]">1. Our Editorial Mission</h2>
          </div>
          {copy.missionParagraphs.map((p, idx) => (
            <p key={idx} className="text-sm sm:text-base text-[#263443] leading-relaxed">
              {p}
            </p>
          ))}
        </section>

        {/* 2. Review Board */}
        <section className="space-y-4 border-b border-slate-100 pb-10">
          <div className="flex items-center gap-2 text-[#B69A6A]">
            <Users className="w-5 h-5" />
            <h2 className="text-2xl font-bold text-[#142B3B]">
              2. Author Qualifications & Review Standards
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#263443] leading-relaxed">{copy.boardIntro}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {copy.boards.map((board, idx) => (
              <div key={idx} className="p-5 rounded-xl bg-slate-50 border border-slate-200">
                <h3 className="text-base font-bold text-[#142B3B]">{board.title}</h3>
                <p className="text-xs sm:text-sm text-[#687482] mt-1.5 leading-relaxed">
                  {board.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Fact-Checking */}
        <section className="space-y-4 border-b border-slate-100 pb-10">
          <div className="flex items-center gap-2 text-[#B69A6A]">
            <FileCheck className="w-5 h-5" />
            <h2 className="text-2xl font-bold text-[#142B3B]">
              3. Fact-Checking & Verification Standards
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#263443] leading-relaxed">
            Before any article, guide, or calculator output is published, it undergoes structured factual review:
          </p>
          <ul className="space-y-2.5 text-xs sm:text-sm text-[#263443]">
            {copy.verificationItems.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#B69A6A] flex-shrink-0 mt-0.5" />
                <span>
                  <strong>{item.label}</strong> {item.text}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {copy.additionalSections.map((sec, idx) => (
          <section
            key={idx}
            className={`space-y-4 ${idx === 0 ? "border-b border-slate-100 pb-10" : ""}`}
          >
            <div className="flex items-center gap-2 text-[#B69A6A]">
              {idx === 0 ? <Award className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
              <h2 className="text-2xl font-bold text-[#142B3B]">{sec.title}</h2>
            </div>
            <p className="text-sm sm:text-base text-[#263443] leading-relaxed">{sec.body}</p>
            {idx === 0 && (
              <p className="text-sm sm:text-base text-[#263443] leading-relaxed">
                {copy.correctionsPrompt}{" "}
                <a href={`mailto:${cfg.email}`} className="text-[#142B3B] font-semibold underline">
                  {cfg.email}
                </a>
                . Valid corrections are implemented within 48 business hours.
              </p>
            )}
          </section>
        ))}
      </div>

      <ConsultationCta siteConfig={cfg} copy={pageCopy.ctaCopy} />
    </div>
  );
}
