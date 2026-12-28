import React from "react";
import { MessageSquare, Users, CreditCard, ThumbsUp, Star, ShieldCheck, Lock, Award } from "lucide-react";
import { BUSINESS_STATS } from "@/data/siteData";
import { IN_CONTENT_BUNDLE } from "@/config/content/in";
import type { BusinessStat, DomainStatsTrustContent } from "@shared/types/domain";

const STAT_ICONS = [MessageSquare, Users, CreditCard, ThumbsUp];

export default function StatsSection({
  stats = BUSINESS_STATS,
  trust = IN_CONTENT_BUNDLE.statsTrust,
}: {
  stats?: BusinessStat[];
  trust?: DomainStatsTrustContent;
}) {
  return (
    <section className="py-14 sm:py-20 bg-[#0B1B28] text-white border-y border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {stats.map((stat, idx) => {
            const Icon = STAT_ICONS[idx % STAT_ICONS.length];
            return (
              <div
                key={idx}
                className="flex flex-col items-center text-center p-4 rounded-xl bg-white/5 border border-white/10 hover:border-[#B69A6A]/40 transition-colors"
              >
                <div className="w-12 h-12 rounded-full bg-[#B69A6A]/20 flex items-center justify-center text-[#B69A6A] mb-3">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
                  {stat.display}
                </div>
                <div className="mt-2 text-xs sm:text-sm font-medium text-slate-300">
                  {stat.label}
                </div>
              </div>
            );
          })}
        </div>

        <div className="trust-signals mt-12 pt-10 border-t border-slate-800">
          <div className="text-center mb-6">
            <span className="text-xs font-semibold text-[#B69A6A] uppercase tracking-wider">
              {trust.trustHeading}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {trust.badges.map((badge, idx) => {
              if (badge.kind === "rating" && trust.showRatingMicrodata) {
                return (
                  <div
                    key={idx}
                    className="trust-badge flex items-center gap-3 p-3.5 rounded-xl bg-white/5 border border-white/10"
                    itemScope
                    itemType="https://schema.org/AggregateRating"
                  >
                    <div className="w-10 h-10 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0">
                      <Star className="w-5 h-5 fill-current" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1 font-bold text-white text-sm">
                        <span itemProp="ratingValue">{badge.ratingValue || "4.9"}</span> /{" "}
                        <span itemProp="bestRating">{badge.bestRating || "5"}</span>
                        <span className="text-xs text-amber-400 font-normal">★★★★★</span>
                      </div>
                      <p className="text-[11px] text-slate-300">
                        <span itemProp="reviewCount">{badge.reviewCount || "1250"}</span>+ Verified Reviews
                      </p>
                    </div>
                  </div>
                );
              }

              const iconStyle =
                badge.kind === "compliance"
                  ? { bg: "bg-emerald-500/20 text-emerald-400", Icon: ShieldCheck }
                  : badge.kind === "security"
                    ? { bg: "bg-sky-500/20 text-sky-400", Icon: Lock }
                    : { bg: "bg-[#B69A6A]/20 text-[#B69A6A]", Icon: Award };

              const IconComp = iconStyle.Icon;

              return (
                <div
                  key={idx}
                  className="trust-badge flex items-center gap-3 p-3.5 rounded-xl bg-white/5 border border-white/10"
                >
                  <div
                    className={`w-10 h-10 rounded-lg ${iconStyle.bg} flex items-center justify-center flex-shrink-0`}
                  >
                    <IconComp className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-white text-sm">{badge.title}</p>
                    <p className="text-[11px] text-slate-300">{badge.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
