import React from "react";
import HeroSlider from "@/components/home/HeroSlider";
import AboutSection from "@/components/home/AboutSection";
import LoanCalculator from "@/components/calculator/LoanCalculator";
import ServicesSection from "@/components/home/ServicesSection";
import SettlementGuideSection from "@/components/home/SettlementGuideSection";
import JourneySection from "@/components/home/JourneySection";
import StatsSection from "@/components/home/StatsSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import FaqSection from "@/components/home/FaqSection";
import ConsultationCta from "@/components/home/ConsultationCta";
import { getCmsData } from "@/lib/cmsData";

export default async function HomePage() {
  const cms = await getCmsData();
  const sec = cms.homepageSectionConfig;

  return (
    <>
      {sec.heroEnabled && <HeroSlider slides={cms.heroSlides} siteConfig={cms.siteConfig} />}

      {sec.aboutEnabled && (
        <AboutSection paragraphs={cms.aboutParagraphs} title={sec.aboutTitle} />
      )}

      {sec.calculatorEnabled && <LoanCalculator defaults={cms.calculatorDefaults} />}

      {sec.servicesEnabled && <ServicesSection services={cms.homepageServices} />}

      {sec.guideEnabled && <SettlementGuideSection />}

      {sec.journeyEnabled && <JourneySection steps={cms.journeySteps} />}

      {sec.statsEnabled && <StatsSection stats={cms.businessStats} />}

      {sec.testimonialsEnabled && (
        <TestimonialsSection testimonials={cms.homepageTestimonials} />
      )}

      {sec.faqEnabled && <FaqSection maxItems={6} faqs={cms.faqs} />}

      {sec.ctaEnabled && (
        <ConsultationCta
          siteConfig={cms.siteConfig}
          title={sec.ctaTitle}
          subtitle={sec.ctaSubtitle}
        />
      )}
    </>
  );
}
