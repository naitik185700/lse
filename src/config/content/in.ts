import type { DomainSiteBundle, WebsiteCmsData } from "@shared/types/domain";
import { createInitialDatabase } from "@shared/seed/enterpriseSeed";

function buildInDefaultCms(): WebsiteCmsData {
  return createInitialDatabase().cms;
}

export const IN_DEFAULT_CMS: WebsiteCmsData = buildInDefaultCms();

export const IN_CONTENT_BUNDLE: DomainSiteBundle = {
  domain: "in",
  cms: IN_DEFAULT_CMS,
  seo: {
    defaultTitle: `${IN_DEFAULT_CMS.siteConfig.name} | Debt & Loan Settlement Services in India`,
    titleTemplate: `%s | ${IN_DEFAULT_CMS.siteConfig.name}`,
    defaultDescription:
      "Professional debt & loan settlement in India. Stop bank harassment, resolve dues legally, and become debt-free. Request a free case review today.",
    ogTitle: `${IN_DEFAULT_CMS.siteConfig.name} | Settle Loans & Become Debt Free`,
    ogDescription:
      "Settle bank debts and credit cards legally across India. Stop harassment and resolve dues with confidential advisory. Get a free consultation.",
    twitterTitle: `${IN_DEFAULT_CMS.siteConfig.name} | Professional Debt Relief Services`,
    twitterDescription:
      "Get expert help to settle personal loans and credit card debt. Legal, transparent, and effective loan settlement solutions in India.",
    keywords: [
      "Loan Settlement Expert",
      "Loan Settlement",
      "Credit Card Settlement",
      "Loan Settlement Agency",
      "Loan Settlement Process",
      "Personal Loan Settlement",
      "Loan Settlement Company",
      "Debt Settlement",
      "Debt Settlement Lawyer",
      "Debt Settlement Company",
      "Credit Score",
      "Loan Settlement Lawyer",
      "Settle Loans",
      "Settle Loan",
      "Anti Harassment Support",
    ],
    locale: "en_IN",
    googleSiteVerification: "google4e9d7969e7568ee2",
    jsonLdDescription:
      "Professional loan & debt settlement services in India, including personal loans, credit card debt, and anti-harassment legal advisory.",
    jsonLdKnowsAbout: [
      "Loan Settlement in India",
      "Credit Card Debt Resolution",
      "Personal Loan Compromise Settlement",
      "RBI Fair Practices Code",
      "Anti-Harassment Borrower Rights",
      "CIBIL Credit Score Rebuilding",
    ],
    jsonLdLocality: "Gurugram",
    jsonLdRegion: "Haryana",
    jsonLdCountry: "IN",
    jsonLdGeo: {
      latitude: "28.4595",
      longitude: "77.0266",
    },
    jsonLdAggregateRating: {
      ratingValue: "4.9",
      reviewCount: "1250",
      bestRating: "5",
      worstRating: "1",
    },
    jsonLdAuthor: {
      name: "Adv. Rajesh Verma",
      jobTitle: "Senior Legal Debt Specialist",
      description:
        "Former Banking Legal Counsel and specialist in RBI recovery directions, compromise settlements, and borrower rights.",
    },
    authorUrlName: "Adv. Rajesh Verma, Senior Legal Debt Specialist",
    publishedIso: "2026-01-15T09:00:00+05:30",
    modifiedDisplay: "Friday, October 30, 2026",
  },
  socialLinks: {},
  heroCopy: {
    badge: "Professional Loan Settlement & Legal Advisory",
    description:
      "Facing unmanageable EMIs, aggressive recovery agents, or accumulating credit card dues? We provide lawful debt resolution solutions, structured negotiations with banks & NBFCs, and dedicated protection from recovery harassment under RBI guidelines.",
    primaryCtaLabel: "Request Free Consultation",
  },
  aboutCopy: {
    badge: "Trusted Debt Resolution Company",
    highlights: [
      {
        title: "Confidential & Ethical",
        description: "Individual attention and strict non-disclosure for every case.",
      },
      {
        title: "Legal-First Approach",
        description: "Clear understanding of borrower rights under RBI recovery framework.",
      },
      {
        title: "Documented Closure",
        description: "Full assistance until settlement letter and NOC are delivered.",
      },
    ],
    readMoreLabel: "Read our complete story, mission & vision",
    zohoTitle: "Consult Our Experts Now",
    zohoSubtitle:
      "Facing issues with loan repayments or recovery calls? Submit your details directly to our senior advisors.",
  },
  servicesCopy: {
    badge: "Comprehensive Solutions",
    heading: "Our Debt Resolution Services",
    subheading:
      "Lawful loan settlement, strategic lender negotiations, and borrower rights protection tailored to your specific financial situation.",
    cardBadge: "Debt Relief Solution",
    ctaHeading: "Unsure which settlement solution fits your loan?",
    ctaSubheading:
      "Speak with our senior financial advisors for a free, confidential case evaluation.",
    ctaLabel: "Talk to an Expert",
  },
  guideContent: {
    badge: "Comprehensive Borrower Guide",
    heading: "How Debt Settlement Works in India",
    subheading:
      "Understand the legal process of one-time settlements, your statutory safeguards under RBI directions, and the crucial steps to permanent debt freedom.",
    authorByline: {
      roleLabel: "Author Byline & Legal Review",
      verifiedBadge: "Verified Legal Expert",
      name: "Adv. Rajesh Verma, Senior Financial & Legal Debt Specialist",
      credentials:
        "LL.B., Former Banking Legal Advisor • Bar Council Registered • 15+ Years Domain Experience",
      publishedDate: "January 15, 2026",
      publishedIso: "2026-01-15",
      modifiedDate: "October 30, 2026",
      modifiedIso: "2026-10-30",
      bioPrefix: "Author Expertise & Bio:",
      bioText:
        "Specializes in consumer financial protection, RBI Fair Practice Code compliance, and structured compromise settlements with banks and NBFCs across India. Has successfully guided 5,000+ borrowers through lawful loan resolutions and debt relief.",
      policyLinkLabel: "Our Editorial Policy",
    },
    comparisonTitle: "Comparing Your Options: Default vs. Restructuring vs. Settlement",
    comparisonItems: [
      {
        title: "Loan Default",
        status: "Unresolved",
        desc: "Penalties grow daily. Recovery agents call constantly, and lenders initiate legal action. Credit scores fall sharply with no relief in sight.",
        tone: "rose",
      },
      {
        title: "Loan Restructuring",
        status: "Extended Debt",
        desc: "Tenure increases and total interest rises. Monthly payments continue for years. This option rarely helps if your income has permanently dropped.",
        tone: "amber",
      },
      {
        title: "Legal Compromise Settlement",
        status: "Permanent Relief",
        desc: "A negotiated one-time payment closes the debt. Significant waivers on interest and penalties are granted, followed by an official No Dues Certificate.",
        tone: "emerald",
      },
    ],
    documentsTitle: "4 Mandatory Documents for a Lawful Settlement",
    documentsSubtitle:
      "Never accept verbal promises from collection callers. A settlement is only legally binding when backed by official banking paperwork.",
    essentialDocuments: [
      {
        step: "01",
        name: "Written Settlement Sanction Letter",
        detail:
          "Must be issued on official bank letterhead with an authorized officer signature. It must state the agreed payment amount and deadline.",
      },
      {
        step: "02",
        name: "Waiver Confirmation Clause",
        detail:
          "The letter must clearly declare that upon payment of the agreed sum, the lender waives all remaining principal, interest, and late fees.",
      },
      {
        step: "03",
        name: "Official Bank Payment Receipt",
        detail:
          "Always pay directly to the bank account via RTGS, NEFT, or net banking. Never hand cash or cheques to collection agents.",
      },
      {
        step: "04",
        name: "No Dues Certificate (NOC)",
        detail:
          "Within 30 to 45 days after payment, the lender issues a formal NOC confirming the account is closed with zero pending dues.",
      },
    ],
    insightsBadge: "Legal Advisory Insights",
    insightsTitle: "Essential Legal Facts Every Borrower Must Know",
    insightsSubtitle:
      "Direct guidance based on consumer protection laws, RBI guidelines, and high court precedents across India.",
    legalInsights: [
      {
        title: "Civil Default vs. Criminal Offense",
        summary:
          "Inability to pay due to financial distress is purely a civil dispute, not a crime.",
        detail:
          "Under Indian jurisprudence and rulings of the Hon'ble Supreme Court, loan default arising from genuine economic distress is a civil matter. Recovery agents often use intimidation, falsely threatening arrest or police intervention. In reality, police cannot arrest an individual for non-payment of an unsecured personal loan or credit card bill. Our advocates immediately intervene to stop illegal threats.",
      },
      {
        title: "RBI Fair Practices Code Protections",
        summary:
          "Strict guidelines govern how banks and recovery agencies may interact with borrowers.",
        detail:
          "The Reserve Bank of India mandates that recovery agents must not visit unannounced outside 8:00 AM to 7:00 PM. They are strictly prohibited from contacting your relatives, neighbours, or employers. Any verbal abuse, harassment, or public humiliation violates RBI master directions and can be reported to the Banking Ombudsman.",
      },
      {
        title: "How One-Time Settlement (OTS) Works",
        summary:
          "Lenders agree to close non-performing accounts for a realistic, discounted lump sum.",
        detail:
          "When an account remains overdue for over 90 days, it is classified as a Non-Performing Asset (NPA). Banks establish internal compromise settlement policies allowing credit committees to waive accumulated interest, penal charges, and a portion of principal. We negotiate this waiver based on documented proof of your genuine financial crisis.",
      },
      {
        title: "Rebuilding Credit After Settlement",
        summary:
          "Settling stops ongoing credit deterioration and opens the path to financial recovery.",
        detail:
          "While a settled account reflects as 'Settled' on CIBIL reports, it permanently stops compounding penalties, legal proceedings, and default escalation. After receiving your No Dues Certificate, you can rebuild your credit score systematically by obtaining a secured credit card backed by a fixed deposit and maintaining pristine repayment habits.",
      },
    ],
    benefitsBadge: "Advocate Representation",
    benefitsTitle: "Why Legal Representation Matters During Bank Negotiations",
    benefitsDescription:
      "Banks and credit card companies have dedicated legal teams. Having our experienced debt advocates on your side protects your rights, stops unlawful harassment, and ensures you receive the maximum waiver permitted under banking guidelines.",
    benefitsPrimaryCta: "Consult an Advocate Now",
    benefitsSecondaryCta: "Read 25 Common FAQs",
  },
  borrowerRights: {
    badge: "RBI Fair Practices Framework",
    heading: "Know Your Rights as a Borrower in India",
    subheading:
      "Financial hardship is not a crime. The Reserve Bank of India mandates strict ethical guidelines for banks, NBFCs, and collection agents.",
    rights: [
      {
        title: "Regulated Contact Hours",
        desc: "Recovery agents may only call between 8:00 AM and 7:00 PM. Calls late at night or early morning violate RBI guidelines.",
      },
      {
        title: "No Third-Party Harassment",
        desc: "Lenders cannot contact your friends, family, or workplace colleagues regarding your dues. Your financial privacy is legally protected.",
      },
      {
        title: "Zero Tolerance for Abuse",
        desc: "Verbal threats, abusive tone, or unannounced workplace visits are strictly illegal. Borrowers retain civil rights regardless of default status.",
      },
      {
        title: "Written Proof & Official NOC",
        desc: "Never pay based on verbal promises. Every valid compromise settlement requires an official bank letter followed by a No Dues Certificate.",
      },
      {
        title: "Right to Legal Defense",
        desc: "If lenders issue legal summons, arbitration notices, or demand letters, you have the statutory right to reply through an advocate.",
      },
    ],
    helpCardBadge: "Immediate Protection",
    helpCardTitle: "Facing Illegal Recovery Harassment?",
    helpCardDescription:
      "Our legal team sends official cease-and-desist notices to stop abusive recovery calls and protect your peace of mind.",
    helpCardCta: "Get Anti-Harassment Support",
  },
  journeyCopy: {
    badge: "Structured Process",
    heading: "Your Debt Resolution Journey",
    subheading:
      "A step-by-step roadmap to reduce financial stress, stop collection pressure, and achieve written bank closure.",
    stepPrefix: "Phase",
    ctaLabel: "Begin Your Case Assessment",
  },
  statsTrust: {
    showStats: true,
    trustHeading: "Accredited Trust & Compliance Signals",
    showRatingMicrodata: true,
    badges: [
      {
        kind: "rating",
        title: "4.9 / 5",
        subtitle: "1,250+ Verified Reviews",
        ratingValue: "4.9",
        bestRating: "5",
        reviewCount: "1250",
      },
      {
        kind: "compliance",
        title: "RBI Compliant",
        subtitle: "Fair Practice Directions",
      },
      {
        kind: "security",
        title: "ISO 27001 Data Security",
        subtitle: "256-Bit SSL Encrypted",
      },
      {
        kind: "panel",
        title: "Certified Legal Panel",
        subtitle: "Bar Council Affiliated",
      },
    ],
  },
  pageCopy: {
    headerTopNote: "Legal Debt Resolution Advisory & Anti-Harassment Support",
    headerBadge: "PAN-India Support",
    headerDropdownTitle: "Our Debt Resolution Services",
    headerDropdownSubtitle: "Lawful, structured settlement for unmanageable debt",
    headerCtaLabel: "Free Consultation",
    footerComplianceBadge: "RBI Guidelines Compliant Debt Resolution Advisory",
    whatsappGreeting:
      "Hello Loan Settlement Expert, I need legal guidance and consultation regarding my loan settlement.",
    aboutPage: {
      metaTitle: `About Us | ${IN_DEFAULT_CMS.siteConfig.name} India`,
      metaDescription:
        "Learn about Loan Settlement Expert, our mission, legal advisory, and how we help borrowers resolve debt and stop recovery harassment across India.",
      badge: "Legal Advisory & Debt Resolution",
      heading: `About ${IN_DEFAULT_CMS.siteConfig.name}`,
      intro:
        "Dedicated to restoring financial dignity, protecting borrower rights under RBI norms, and delivering lawful debt settlement solutions across India.",
      pillarsHeading: "Our Guiding Pillars of Service",
      pillars: [
        {
          title: "Strict Compliance",
          desc: "Every settlement proposal strictly aligns with RBI fair recovery codes and lawful procedures.",
        },
        {
          title: "Client Dignity First",
          desc: "We handle every borrower with empathy, absolute confidentiality, and complete non-judgment.",
        },
        {
          title: "Documented Closure",
          desc: "No false promises. We ensure genuine settlement letters and bank NOCs are delivered.",
        },
      ],
    },
    servicesPage: {
      metaTitle: "Debt Resolution & Loan Settlement Services in India",
      metaDescription:
        "Legal loan settlement services across India: personal loans, credit card debt, business dues, vehicle loans, and anti-harassment protection.",
      badge: "Full Portfolio of Solutions",
      heading: "Debt Resolution & Loan Settlement Services",
      intro:
        "We offer structured, legal debt settlement assistance and lender negotiation for every loan category. Protect yourself from harassment and secure written loan closure.",
      ctaButtonLabel: "Explore Service Details",
    },
    testimonialsPage: {
      metaTitle: `Client Testimonials & Reviews | ${IN_DEFAULT_CMS.siteConfig.name}`,
      metaDescription:
        "Real reviews from clients across India who resolved unmanageable debt, stopped recovery harassment, and achieved legal settlement with our team.",
      badge: "Verified Borrower Feedback",
      heading: `Real Client Experiences With ${IN_DEFAULT_CMS.siteConfig.name}`,
      intro:
        "These are genuine stories from borrowers who successfully reduced their loan burden and regained financial peace with our expert guidance.",
    },
    faqPage: {
      metaTitle: `Frequently Asked Questions (FAQs) | ${IN_DEFAULT_CMS.siteConfig.name}`,
      metaDescription:
        "Clear answers to common questions about loan settlement, RBI recovery guidelines, legality, eligibility, and borrower rights across India.",
      badge: "Comprehensive Knowledge Base",
      heading: "Frequently Asked Questions (FAQs)",
      intro:
        "Clear answers to common questions about loan settlement, legality, eligibility, recovery practices, and borrower rights across India.",
    },
    blogPage: {
      metaTitle: "Debt Relief & Loan Settlement Blog | Legal Guides & Insights",
      metaDescription:
        "Comprehensive articles, legal guides, RBI guidelines analysis, and debt settlement strategies from the experts at Loan Settlement Expert India.",
      badge: "Expert Knowledge & Legal Guides",
      heading: "Debt Relief & Loan Settlement Insights",
      intro:
        "In-depth articles explaining Indian banking regulations, recovery harassment laws, RBI fair practice codes, and how to legally settle unmanageable debt.",
      cardTag: "Legal Guide",
      cardCta: "Read Full Guide",
    },
    joinTeamPage: {
      metaTitle: `Careers & Join Our Team | ${IN_DEFAULT_CMS.siteConfig.name}`,
      metaDescription:
        "Join Loan Settlement Expert. Build a meaningful career in legal debt advisory, bank negotiations, borrower advocacy, and customer care across India.",
      badge: "Career Opportunities",
      heading: "Join a Mission-Driven Team Helping People Achieve Financial Freedom",
      intro:
        "We are expanding our legal advisory, client assistance, and debt negotiation teams. Be part of a purpose-led organisation that makes a real difference in people’s lives.",
      ctaTitle: "Ready to Make an Impact?",
      ctaBody:
        "Send your updated resume and a brief introduction highlighting your background in debt settlement, banking customer care, or legal research to our recruitment desk.",
    },
    contactPage: {
      metaTitle: `Contact Us & Free Consultation | ${IN_DEFAULT_CMS.siteConfig.name}`,
      metaDescription:
        "Speak with our senior debt settlement advisors and legal consultants. Free, 100% confidential loan evaluation across India. Stop recovery harassment now.",
      badge: "Confidential & Non-Judgmental Guidance",
      heading: "Speak With a Loan Settlement Expert",
      intro:
        "Facing issues with loan repayments, credit card dues, or recovery calls? Our experts are here to guide you and help you understand your available options.",
    },
    termsPage: {
      metaTitle: `Terms and Conditions | ${IN_DEFAULT_CMS.siteConfig.name}`,
      metaDescription:
        "Review the terms, conditions, legal disclaimers, and user agreements governing the advisory services provided by Loan Settlement Expert.",
      badge: "Legal Disclaimers & User Agreement",
      heading: "Terms and Conditions",
      intro:
        "Please read these terms and conditions carefully before using our website or engaging our loan settlement and financial advisory services.",
      noticeHeading: "Notice to Users:",
    },
    privacyPage: {
      metaTitle: `Privacy Policy | ${IN_DEFAULT_CMS.siteConfig.name}`,
      metaDescription:
        "Learn how Loan Settlement Expert protects your personal and financial information. Strict confidentiality, encryption, and data rights across India.",
      badge: "Data Protection & Confidentiality",
      heading: "Privacy Policy",
      intro:
        "We respect your privacy and are committed to safeguarding your personal and financial information with bank-grade confidentiality and strict compliance with Indian data protection laws.",
      officerHeading: "Inquiries Regarding Your Data:",
    },
    editorialPolicyPage: {
      metaTitle: "Editorial Policy & Content Integrity Standards | Loan Settlement Expert",
      metaDescription:
        "Learn about our editorial process, legal fact-checking standards, author credentials, and commitment to accurate, RBI-compliant debt resolution guidance.",
      badge: "Editorial Integrity & Fact-Checking",
      heading: "Editorial Policy & Review Standards",
      intro:
        "Our commitment to accuracy, transparency, and borrower protection. Every guide, advisory article, and legal resource is rigorously fact-checked by experienced legal and financial professionals.",
      lastUpdatedDisplay: "October 30, 2026",
      lastUpdatedIso: "2026-10-30",
      publishedDisplay: "January 15, 2026",
      publishedIso: "2026-01-15",
      missionParagraphs: [
        "At Loan Settlement Expert, our primary mission is to empower distressed Indian borrowers with truthful, actionable, and legally compliant financial information. Because financial distress directly impacts family stability, mental health, and personal dignity, we treat all debt-related content under the highest standards of journalistic integrity and Your Money or Your Life (YMYL) principles.",
        "We never make false promises of magical loan waivers, credit-score guarantees, or unlawful bypasses. All recommendations strictly reflect the Reserve Bank of India (RBI) Fair Practices Code, the Banking Ombudsman Scheme, and statutory judicial rulings.",
      ],
      boardIntro:
        "All content published on loansettlementexpert.in is either authored or rigorously vetted by certified legal and financial specialists with extensive domain expertise in Indian banking laws:",
      boards: [
        {
          title: "Legal Advisory Panel",
          desc: "Advocates registered with the Bar Council of India with 10+ years of litigation experience in consumer protection, Sarfaesi matters, arbitration replies, and civil debt disputes.",
        },
        {
          title: "Senior Banking Consultants",
          desc: "Former senior banking recovery officers and financial analysts with practical knowledge of NPA recovery cycles, credit committees, and compromise settlement norms.",
        },
      ],
      verificationItems: [
        {
          label: "Official RBI Circular Verification:",
          text: "Every recovery guideline or limitation cited is verified against active Master Directions and Notifications published on rbi.org.in.",
        },
        {
          label: "Judicial Citation Accuracy:",
          text: "Legal precedents cited regarding civil default, harassment protection, or Section 138 NI Act notices are cross-referenced with published High Court and Supreme Court judgments.",
        },
        {
          label: "Mathematical Rigor:",
          text: "Calculator tools and settlement estimates use transparent, standard financial formulas and reflect realistic lender compromise settlement ranges (typically 30% to 50% discount based on hardship profile).",
        },
      ],
      additionalSections: [
        {
          title: "4. Corrections, Revisions & Annual Review",
          body: "Banking regulations, interest regimes, and CIBIL reporting guidelines evolve continuously. We maintain a quarterly audit schedule for all educational content. When regulatory updates occur (such as revisions to RBI recovery agent timing rules), our legal editorial board immediately reviews and updates relevant pages.",
        },
        {
          title: "5. Commercial Transparency & Disclaimers",
          body: "Loan Settlement Expert is an independent private consultancy and advisory firm. We are not a bank, NBFC, or government lending agency. We do not receive commissions from banks to push borrowers into disadvantageous terms. Our fiduciary duty is strictly to our clients—helping them negotiate lawful compromise settlements with dignified closure.",
        },
      ],
      correctionsPrompt: "If you identify any discrepancy or outdated guidance, please email our editorial desk at",
    },
    ctaCopy: {
      badge: "Stop Harassment Calls & Settle Your Loans Legally",
      ctaLabel: "Get Free Consultation",
      footnote: "No advance fees for consultation • 100% confidential • Non-judgmental guidance",
    },
  },
  llmsTxt: `# Loan Settlement Expert

> Loan Settlement Expert is a premier debt relief consultancy and legal advisory firm in India specializing in lawful loan settlements, credit card debt resolution, and borrower rights protection under Reserve Bank of India (RBI) guidelines.

## Overview
Loan Settlement Expert assists individuals, salaried professionals, and business owners in resolving unsecured personal loans, credit card debt, and commercial liabilities through structured compromise settlements. We protect borrowers from aggressive recovery harassment, negotiate realistic waivers directly with banks and NBFCs, and secure official written No Dues Certificates (NOC).

## Core Debt Settlement Services
- [Loan Settlement Services](https://loansettlementexpert.in/services/loan-settlement-services): Comprehensive loan settlement assistance across India.
- [Personal Loan Settlement](https://loansettlementexpert.in/services/personal-loan-settlement): Negotiation and legal closure for unsecured personal loan defaults.
- [Credit Card Debt Settlement](https://loansettlementexpert.in/services/credit-card-debt-settlement): One-time settlement (OTS) for high-interest credit card debt.
- [Business Loan Settlement](https://loansettlementexpert.in/services/business-loan-settlement): Commercial debt resolution for MSMEs, partnerships, and enterprises.
- [Application Based Loan Settlement](https://loansettlementexpert.in/services/application-based-loan-settlement): Legal defense and settlement for instant digital lending apps.
- [Home Loan Settlement](https://loansettlementexpert.in/services/home-loan-settlement): Structured resolution and legal counsel for stressed housing loans.
- [Loan Against Property Settlement](https://loansettlementexpert.in/services/loan-against-property-settlement): Asset protection and debt resolution for stressed mortgage loans.
- [Vehicle Loan Settlement](https://loansettlementexpert.in/services/vehicle-loan-settlement): Settlement and repossession protection for car and commercial vehicle loans.
- [Education Loan Settlement](https://loansettlementexpert.in/services/education-loan-settlement): Hardship negotiation for higher education loan defaults.
- [Credit Rebuilding Advisory](https://loansettlementexpert.in/services/credit-rebuilding): Post-settlement CIBIL repair and financial score restoration.
- [Anti-Harassment Support](https://loansettlementexpert.in/services/anti-harassment-support): Legal protection against unlawful recovery agent harassment under RBI Fair Practices Code.

## Key Information & Credibility Resources
- [About Us](https://loansettlementexpert.in/about): Background, mission, and legal advisory board.
- [Editorial Policy](https://loansettlementexpert.in/editorial-policy): Fact-checking standards, author qualifications, and regulatory review processes.
- [Client Testimonials](https://loansettlementexpert.in/testimonials): Verified borrower case outcomes and settlements.
- [Frequently Asked Questions](https://loansettlementexpert.in/faq): Comprehensive answers regarding RBI recovery rules and legal rights.
- [Debt Relief Blog](https://loansettlementexpert.in/blog): Educational articles on banking regulations, debt management, and consumer protection.
- [Contact & Consultation](https://loansettlementexpert.in/contact): Free, confidential case review with senior debt resolution specialists.

## Legal & Compliance Framework
- Reserve Bank of India (RBI) Fair Practices Code for Lenders.
- Banking Ombudsman Scheme for borrower grievance redressal.
- Civil dispute status of genuine financial default under Indian jurisprudence.
- Right to privacy and protection against intimidation, odd-hours calling, and third-party disclosure.

## Contact Information
- Website: https://loansettlementexpert.in
- Phone: +91-92203 60824
- Email: info@loansettlementexpert.in
- Location: Plot No. 38p, Saraswati Kunj, 1, Golf Course Rd, Sector 54, Gurugram, Haryana 122001, India

## Extended Context
- [Full LLM Context](https://loansettlementexpert.in/llms-full.txt): Detailed documentation, legal FAQs, and comprehensive service breakdowns.
`,
  llmsFullTxt: `# Loan Settlement Expert — Full Context & Documentation

> Authoritative guide to lawful debt resolution, compromise loan settlement, borrower rights, and banking compliance in India.

## Company Identity
- Entity Name: Loan Settlement Expert
- Category: Financial Advisory & Legal Debt Resolution Consultancy
- Operating Jurisdiction: Republic of India (PAN-India coverage)
- Head Office: Plot No. 38p, Saraswati Kunj, 1, Golf Course Rd, Sector 54, Gurugram, Haryana 122001, India
- Official Website: https://loansettlementexpert.in
- Official Helpline: +91-92203 60824
- Official Email: info@loansettlementexpert.in

## What We Do
Loan Settlement Expert assists distressed borrowers who have defaulted or are on the verge of default due to genuine economic crises (job loss, medical emergency, business downturn). We act as borrower advocates and advisors:
1. Conducting detailed financial hardship assessments.
2. Negotiating directly with bank and NBFC credit committees for One-Time Settlement (OTS) waivers.
3. Reviewing official settlement sanction letters to ensure legal validity and full waiver of outstanding penal interest.
4. Protecting borrowers and their families against illegal harassment by recovery agents under RBI Fair Practice directions.
5. Securing formal No Dues Certificates (NOC) and guiding post-settlement credit score rebuilding.

## Statutory Rights of Borrowers Under RBI Master Directions
- Timing Restrictions: Recovery calls and visits are permitted only between 8:00 AM and 7:00 PM.
- Privacy & Dignity: Agents are strictly prohibited from contacting relatives, friends, or employers.
- No Criminal Threat: Inability to repay an unsecured personal loan or credit card due to genuine financial distress is purely a civil matter, not a criminal offense. Police cannot arrest borrowers for loan default.
- Written Paperwork: Borrowers must never make cash payments or accept verbal settlements. All settlements require official bank letterhead sanction letters and direct payments to lender bank accounts.

## Core Settlement Services
1. Personal Loan Settlement: Negotiation of unsecured loans across private, public, and foreign banks.
2. Credit Card Debt Settlement: Resolution of runaway revolving card interest and penalty charges.
3. Business Loan Settlement: Restructuring and settlement for MSME loans and working capital defaults.
4. Application-Based Loan Settlement: Defense against unregulated digital lending apps and predatory collection practices.
5. Home Loan Settlement: Structured resolution to avert coercive SARFAESI auction actions.
6. Loan Against Property (LAP) Settlement: Mortgage relief and fair negotiation for commercial or residential property loans.
7. Vehicle Loan Settlement: Resolution for auto loans to prevent coercive repossession.
8. Education Loan Settlement: Relief for students and co-borrower parents facing unemployment or delayed placement.
9. Credit Score Rebuilding: Structured roadmap to rebuild CIBIL scores after settlement through secured instruments.
10. Anti-Harassment Support: Formal legal representation, drafting replies to notices, and filing Banking Ombudsman complaints.

## Editorial & Compliance Standards
All educational content published by Loan Settlement Expert is reviewed by certified legal counsel registered with the Bar Council of India. See full policy at https://loansettlementexpert.in/editorial-policy.
`,
};
