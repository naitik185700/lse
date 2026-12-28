import React from "react";
import Link from "next/link";
import { BookOpen, HelpCircle, Shield, ArrowRight, Scale, CheckCircle2, Calendar } from "lucide-react";
import { IN_CONTENT_BUNDLE } from "@/config/content/in";
import type { DomainGuideContent } from "@shared/types/domain";

const TONE_CLASSES: Record<"rose" | "amber" | "emerald", string> = {
  rose: "border-rose-200 bg-rose-50/50",
  amber: "border-amber-200 bg-amber-50/50",
  emerald: "border-emerald-200 bg-emerald-50/50",
};

export default function SettlementGuideSection({
  content = IN_CONTENT_BUNDLE.guideContent,
}: {
  content?: DomainGuideContent;
}) {
  const byline = content.authorByline;

  return (
    <section className="py-16 sm:py-24 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#142B3B]/10 text-[#142B3B] text-xs font-semibold mb-3">
            <BookOpen className="w-3.5 h-3.5 text-[#B69A6A]" />
            <span>
              {content.badge}
              <span className="sr-only">.</span>
            </span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#142B3B] tracking-tight">
            {content.heading}
            <span className="sr-only">.</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#687482] leading-relaxed">
            {content.subheading}
          </p>
        </div>

        {/* E-E-A-T Author Byline, Credentials, Content Dates & Editorial Policy */}
        {byline && (
          <div
            className="author-byline bg-[#F7F8FA] border border-slate-200 rounded-2xl p-6 sm:p-7 mb-14 shadow-xs"
            itemScope
            itemType="https://schema.org/Person"
            itemProp="author"
          >
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-5 border-b border-slate-200">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-full bg-[#142B3B] text-[#B69A6A] font-bold text-lg flex items-center justify-center flex-shrink-0 shadow-xs">
                  {byline.name.includes("Rajesh") ? "RV" : "LE"}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-0.5">
                    <span className="text-xs font-semibold text-[#687482] uppercase tracking-wider">
                      {byline.roleLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {byline.verifiedBadge}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-[#142B3B]" itemProp="name">
                    {byline.name}
                  </h3>
                  <p className="text-xs text-[#687482]" itemProp="jobTitle">
                    {byline.credentials}
                  </p>
                </div>
              </div>

              {/* Content Publication & Modification Dates */}
              <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end gap-1 text-xs text-[#687482] flex-shrink-0">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#B69A6A]" />
                  <span>
                    Last Modified:{" "}
                    <time
                      dateTime={byline.modifiedIso}
                      itemProp="dateModified"
                      className="font-semibold text-[#142B3B]"
                    >
                      {byline.modifiedDate}
                    </time>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span>
                    Published:{" "}
                    <time dateTime={byline.publishedIso} itemProp="datePublished">
                      {byline.publishedDate}
                    </time>
                  </span>
                </div>
              </div>
            </div>

            {/* Author Expertise Signals & Editorial Policy */}
            <div className="pt-4 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 text-xs text-[#263443] leading-relaxed">
              <p itemProp="description" className="max-w-3xl">
                <strong className="text-[#142B3B]">{byline.bioPrefix}</strong> {byline.bioText}
              </p>
              <Link
                href="/editorial-policy"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#142B3B] hover:text-[#B69A6A] underline underline-offset-4 flex-shrink-0 transition-colors"
              >
                <span>{byline.policyLinkLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}

        {/* 3-Way Comparison Grid */}
        <div className="mb-16">
          <h3 className="text-xl sm:text-2xl font-bold text-[#142B3B] mb-6 text-center">
            {content.comparisonTitle}
            <span className="sr-only">.</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {content.comparisonItems.map((item, idx) => (
              <div
                key={idx}
                className={`p-6 rounded-2xl border ${TONE_CLASSES[item.tone]} flex flex-col justify-between`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-lg font-bold text-[#142B3B]">
                      {item.title}
                      <span className="sr-only">.</span>
                    </p>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[#142B3B]">
                      {item.status}
                      <span className="sr-only">.</span>
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#263443] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4 Essential Settlement Documents */}
        <div className="bg-[#F7F8FA] p-8 sm:p-10 rounded-2xl border border-slate-200 mb-16">
          <div className="max-w-3xl mb-8">
            <h3 className="text-xl sm:text-2xl font-bold text-[#142B3B]">
              {content.documentsTitle}
              <span className="sr-only">.</span>
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-[#687482] leading-relaxed">
              {content.documentsSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {content.essentialDocuments.map((doc, idx) => (
              <div
                key={idx}
                className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-bold text-[#B69A6A] tracking-wider block mb-2">
                    DOCUMENT {doc.step}
                    <span className="sr-only">.</span>
                  </span>
                  <p className="text-sm font-bold text-[#142B3B] mb-2 leading-snug">
                    {doc.name}
                    <span className="sr-only">.</span>
                  </p>
                  <p className="text-xs text-[#687482] leading-relaxed">{doc.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Legal Insights Section */}
        <div className="mb-16">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#142B3B]/10 text-[#142B3B] text-xs font-semibold mb-3">
              <Scale className="w-3.5 h-3.5 text-[#B69A6A]" />
              <span>
                {content.insightsBadge}
                <span className="sr-only">.</span>
              </span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-[#142B3B]">
              {content.insightsTitle}
              <span className="sr-only">.</span>
            </h3>
            <p className="mt-2 text-sm text-[#687482]">{content.insightsSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {content.legalInsights.map((insight, idx) => (
              <div
                key={idx}
                className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-[#B69A6A] mb-2">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      Statutory Right<span className="sr-only">.</span>
                    </span>
                  </div>
                  <p className="text-base sm:text-lg font-bold text-[#142B3B] mb-1">
                    {insight.title}
                    <span className="sr-only">.</span>
                  </p>
                  <p className="text-xs font-medium text-[#B69A6A] mb-3">{insight.summary}</p>
                  <p className="text-xs sm:text-sm text-[#263443] leading-relaxed">
                    {insight.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Legal Advisory Benefits Box */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-gradient-to-r from-[#0B1B28] to-[#142B3B] text-white p-8 sm:p-10 rounded-2xl">
          <div className="lg:col-span-8 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs text-[#B69A6A] border border-white/10">
              <Shield className="w-3.5 h-3.5" />
              <span>
                {content.benefitsBadge}
                <span className="sr-only">.</span>
              </span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold">
              {content.benefitsTitle}
              <span className="sr-only">.</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
              {content.benefitsDescription}
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-3">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center gap-2 bg-[#B69A6A] hover:bg-[#A38756] text-[#0B1B28] font-bold text-sm py-3.5 px-6 rounded-lg shadow-sm transition-colors text-center"
            >
              <span>{content.benefitsPrimaryCta}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/faq"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white border border-white/20 text-sm font-medium py-3 px-6 rounded-lg transition-colors text-center"
            >
              <HelpCircle className="w-4 h-4 text-[#B69A6A]" />
              <span>{content.benefitsSecondaryCta}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
