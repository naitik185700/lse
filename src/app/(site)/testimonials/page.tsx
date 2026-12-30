import React from "react";
import type { Metadata } from "next";
import { Quote, MapPin, Star, ShieldCheck } from "lucide-react";
import ConsultationCta from "@/components/home/ConsultationCta";
import { getSiteConfig } from "@/lib/get-site-config";

export async function generateMetadata(): Promise<Metadata> {
  const { cms, pageCopy } = await getSiteConfig();
  const hasPublishedTestimonials = cms.testimonials.some((t) => t.status !== "DRAFT");
  return {
    title: pageCopy.testimonialsPage.metaTitle,
    description: pageCopy.testimonialsPage.metaDescription,
    ...(!hasPublishedTestimonials
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
    alternates: {
      canonical: `${cms.siteConfig.url}/testimonials`,
    },
    openGraph: {
      title: pageCopy.testimonialsPage.metaTitle,
      description: pageCopy.testimonialsPage.metaDescription,
      url: `${cms.siteConfig.url}/testimonials`,
    },
  };
}

export default async function TestimonialsPage() {
  const { cms, pageCopy } = await getSiteConfig();
  const testimonials = cms.testimonials.filter((t) => t.status !== "DRAFT");
  const copy = pageCopy.testimonialsPage;

  return (
    <div className="bg-white">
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
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <h2 className="sr-only">Verified Client Reviews and Testimonials</h2>
        {testimonials.length === 0 ? (
          <div className="bg-[#F7F8FA] p-8 sm:p-10 rounded-2xl border border-slate-200 max-w-3xl mx-auto text-center space-y-3">
            <ShieldCheck className="w-9 h-9 text-[#B69A6A] mx-auto" />
            <h3 className="text-xl font-bold text-[#142B3B]">
              {copy.emptyNoticeTitle || "Client Review Verification Standards"}
            </h3>
            <p className="text-sm text-[#687482] leading-relaxed">
              {copy.emptyNoticeBody ||
                "Verified reviews are published strictly after formal closure confirmation and explicit borrower permission."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {testimonials.map((t, idx) => (
              <div
                key={t.id || idx}
                className="bg-[#F7F8FA] p-6 rounded-2xl border border-slate-200 flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Quote className="w-8 h-8 text-[#B69A6A]/40" />
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {[...Array(t.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-current" />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-[#263443] leading-relaxed italic">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[#142B3B]">{t.name}</h3>
                    <div className="flex items-center gap-1 text-xs text-[#687482] mt-0.5">
                      <MapPin className="w-3 h-3 text-[#B69A6A]" />
                      <span>{t.location}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                    Resolved
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConsultationCta siteConfig={cms.siteConfig} copy={pageCopy.ctaCopy} />
    </div>
  );
}
