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
import BorrowerRightsSection from "@/components/home/BorrowerRightsSection";
import { getSiteConfig } from "@/lib/get-site-config";

export default async function HomePage() {
  const {
    cms,
    heroCopy,
    aboutCopy,
    servicesCopy,
    guideContent,
    borrowerRights,
    journeyCopy,
    statsTrust,
    pageCopy,
  } = await getSiteConfig();
  const sec = cms.homepageSectionConfig;

  return (
    <>
      {sec.heroEnabled && (
        <HeroSlider
          slides={cms.heroSlides}
          siteConfig={cms.siteConfig}
          copy={heroCopy}
        />
      )}

      {sec.aboutEnabled && (
        <AboutSection
          paragraphs={cms.aboutParagraphs}
          title={sec.aboutTitle}
          copy={aboutCopy}
          zohoFormUrl={cms.siteConfig.zohoFormUrl}
        />
      )}

      {sec.calculatorEnabled && <LoanCalculator defaults={cms.calculatorDefaults} />}

      {sec.servicesEnabled && (
        <ServicesSection services={cms.homepageServices} copy={servicesCopy} />
      )}

      {sec.guideEnabled && <SettlementGuideSection content={guideContent} />}

      <BorrowerRightsSection content={borrowerRights} />

      {sec.journeyEnabled && <JourneySection steps={cms.journeySteps} copy={journeyCopy} />}

      {sec.statsEnabled && <StatsSection stats={cms.businessStats} trust={statsTrust} />}

      {sec.testimonialsEnabled && cms.homepageTestimonials.length > 0 && (
        <TestimonialsSection testimonials={cms.homepageTestimonials} />
      )}

      {sec.faqEnabled && <FaqSection maxItems={6} faqs={cms.faqs} />}

      {sec.ctaEnabled && (
        <ConsultationCta
          siteConfig={cms.siteConfig}
          title={sec.ctaTitle}
          subtitle={sec.ctaSubtitle}
          copy={pageCopy.ctaCopy}
        />
      )}
    </>
  );
}
