import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Scale, Award } from "lucide-react";
import { ABOUT_HOMEPAGE_PARAGRAPHS } from "@/data/siteData";
import { IN_CONTENT_BUNDLE } from "@/config/content/in";
import ZohoForm from "@/components/forms/ZohoForm";
import type { DomainAboutCopy } from "@shared/types/domain";

const HIGHLIGHT_ICONS = [ShieldCheck, Scale, Award];

export default function AboutSection({
  paragraphs = ABOUT_HOMEPAGE_PARAGRAPHS,
  title = "About Loan Settlement Expert",
  copy = IN_CONTENT_BUNDLE.aboutCopy,
  zohoFormUrl,
}: {
  paragraphs?: string[];
  title?: string;
  copy?: DomainAboutCopy;
  zohoFormUrl?: string;
}) {
  return (
    <section className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#142B3B]/10 text-[#142B3B] text-xs font-semibold mb-3">
            <Scale className="w-3.5 h-3.5 text-[#B69A6A]" />
            <span>{copy.badge}</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#142B3B] tracking-tight">
            {title}
          </h2>
          <div className="w-20 h-1 bg-[#B69A6A] mt-3 rounded-full" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-5 text-sm sm:text-base text-[#263443] leading-relaxed">
            {paragraphs.map((paragraph, idx) => (
              <p key={idx} className="text-justify sm:text-left">
                {paragraph}
              </p>
            ))}

            <div className="pt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-200">
              {copy.highlights.map((h, idx) => {
                const Icon = HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
                return (
                  <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-100">
                    <Icon className="w-6 h-6 text-[#B69A6A] mb-2" />
                    <h3 className="text-sm font-semibold text-[#142B3B]">{h.title}</h3>
                    <p className="text-xs text-[#687482] mt-1">{h.description}</p>
                  </div>
                );
              })}
            </div>

            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#142B3B] hover:text-[#B69A6A] transition-colors group"
              >
                <span>{copy.readMoreLabel}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-[#B69A6A]" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 w-full">
            <ZohoForm
              title={copy.zohoTitle}
              subtitle={copy.zohoSubtitle}
              zohoFormUrl={zohoFormUrl}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
