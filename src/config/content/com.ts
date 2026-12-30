import type { DomainSiteBundle } from "@shared/types/domain";
import {
  COM_EMAIL,
  COM_NAME,
  COM_PHONE,
  COM_URL,
  createInitialComCms,
} from "@shared/seed/comSeed";

const COM_CMS = createInitialComCms();
export const COM_CONTENT_BUNDLE: DomainSiteBundle = {
  domain: "com",
  cms: COM_CMS,
  seo: {
    defaultTitle: `${COM_NAME} | Structured Loan Settlement & Debt Relief Guidance`,
    titleTemplate: `%s | ${COM_NAME}`,
    defaultDescription:
      "Independent loan settlement advisory, One-Time Settlement planning, and RBI Fair Practices borrower guidance across India on loansettlementexpert.com.",
    ogTitle: `${COM_NAME} | Resolve Unsecured Debt Legally`,
    ogDescription:
      "Confidential borrower evaluation, OTS negotiation planning, and harassment escalation guidance across India.",
    ogImage: "/images/com/hero/hero-lawful-settlement.jpg",
    twitterTitle: `${COM_NAME} | Debt Resolution Advisory`,
    twitterDescription:
      "Practical loan and credit card compromise settlement planning backed by clear bank documentation.",
    keywords: [
      "Loan Settlement India",
      "One Time Settlement OTS",
      "Credit Card Debt Settlement",
      "Personal Loan Debt Resolution",
      "RBI Fair Practices Recovery Guidelines",
      "Stop Recovery Harassment Legally",
      "Loan Settlement Expert",
    ],
    locale: "en_IN",
    googleSiteVerification: process.env.COM_GOOGLE_SITE_VERIFICATION?.trim() || undefined,
    jsonLdDescription:
      "Independent financial consultancy providing structured loan settlement planning, One-Time Settlement documentation verification, and borrower rights guidance across India.",
    jsonLdKnowsAbout: [
      "One-Time Loan Settlement (OTS)",
      "Credit Card Debt Compromise",
      "Personal Loan Arrears Resolution",
      "RBI Fair Practices Code",
      "No Dues Certificate Verification",
    ],
    jsonLdLocality: "PAN-India",
    jsonLdRegion: "India",
    jsonLdCountry: "IN",
    authorUrlName: `${COM_NAME} Editorial & Compliance Desk`,
    publishedIso: "2026-12-30T14:00:00+05:30",
    modifiedDisplay: "Wednesday, December 30, 2026",
  },
  socialLinks: {},
  heroCopy: {
    badge: "Independent Debt Resolution & Borrower Guidance",
    description:
      "Struggling with overdue EMIs, compounding credit card dues, or relentless collector calls? We help distressed borrowers organize hardship documentation, counter unlawful recovery conduct under RBI rules, and pursue verified written settlements.",
    primaryCtaLabel: "Schedule Free Evaluation",
  },
  aboutCopy: {
    badge: "Borrower-Focused Resolution",
    highlights: [
      {
        title: "Private Case Handling",
        description: "Strict confidentiality across every lender record and hardship file.",
      },
      {
        title: "Compliance Centered",
        description: "Guidance anchored strictly in RBI Fair Practices standards.",
      },
      {
        title: "Verified Letters Only",
        description: "No payment recommended without bank letterhead OTS & NOC terms.",
      },
    ],
    readMoreLabel: "Explore our advisory mission and standards",
    zohoTitle: "Request Confidential Case Review",
    zohoSubtitle:
      "Share your loan overview securely via our consultation portal to receive structured guidance.",
  },
  servicesCopy: {
    badge: "Tailored Resolution Categories",
    heading: "Debt Settlement Categories We Advise On",
    subheading:
      "Structured negotiation planning and borrower rights support tailored across unsecured, secured, and digital lending obligations.",
    cardBadge: "Advisory Scope",
    ctaHeading: "Need help choosing the right debt resolution route?",
    ctaSubheading:
      "Discuss your active loans privately with our advisors for a practical, zero-pressure assessment.",
    ctaLabel: "Request Advisor Call",
  },
  guideContent: {
    badge: "Borrower Knowledge Guide",
    heading: "How Lawful Compromise Settlement Works",
    subheading:
      "Compare realistic debt exit options, check mandatory settlement paperwork, and understand key borrower safeguards in India.",
    authorByline: {
      roleLabel: "Editorial Review & Standards",
      verifiedBadge: "Compliance Reviewed",
      name: "loansettlementexpert.com Editorial & Compliance Desk",
      credentials: "Reviewed against active RBI Master Directions & Fair Practices Norms",
      publishedDate: "December 28, 2026",
      publishedIso: "2026-12-28",
      modifiedDate: "December 28, 2026",
      modifiedIso: "2026-12-28",
      bioPrefix: "Editorial Scope:",
      bioText:
        "Prepared strictly for educational borrower clarity covering OTS eligibility checkpoints, bank sanction verification steps, and Ombudsman grievance escalation rules.",
      policyLinkLabel: "Read Editorial Standards",
    },
    comparisonTitle: "Comparing Paths: Unresolved Default vs. Restructuring vs. OTS",
    comparisonItems: [
      {
        title: "Unaddressed Default",
        status: "Escalating Penalties",
        desc: "Late charges compound monthly while collection outreach and legal demand notices intensify without reducing principal liability.",
        tone: "rose",
      },
      {
        title: "EMI Restructuring",
        status: "Longer Horizon",
        desc: "Stretches repayment duration and adds cumulative interest—helpful only if steady household income has already stabilized.",
        tone: "amber",
      },
      {
        title: "Written OTS Closure",
        status: "Defined Settlement",
        desc: "Negotiated bank-approved lump-sum discharge closes the account formally once residual penalties are waived via an NOC.",
        tone: "emerald",
      },
    ],
    documentsTitle: "4 Paperwork Checkpoints Before Remitting Settlement Funds",
    documentsSubtitle:
      "Verbal commitments from field agents carry zero legal protection. Always confirm these four items first.",
    essentialDocuments: [
      {
        step: "01",
        name: "Official Bank Letterhead",
        detail:
          "Settlement offers must originate from verified lender domain emails or stamped branch/recovery office stationery.",
      },
      {
        step: "02",
        name: "Explicit Waiver Clause",
        detail:
          "Text must confirm that paying the agreed sum settles 100% of remaining principal, interest, and late penalties.",
      },
      {
        step: "03",
        name: "Direct Bank Remittance",
        detail:
          "Transfer funds strictly to the lender loan/card account via traceable NEFT/RTGS—never cash to individuals.",
      },
      {
        step: "04",
        name: "No Dues Certificate",
        detail:
          "Retain final closure confirmation (NOC) for future CIBIL or bureau verification updates.",
      },
    ],
    insightsBadge: "Regulatory Context",
    insightsTitle: "Important Legal & Banking Principles for Borrowers",
    insightsSubtitle:
      "Essential factual distinctions between civil debt hardship, collector conduct norms, and formal credit recovery.",
    legalInsights: [
      {
        title: "Genuine Hardship Is a Civil Matter",
        summary: "Unintentional default triggered by financial crisis is contractual, not criminal.",
        detail:
          "Borrowers struggling after illness, job loss, or business downturn face civil recovery claims rather than criminal arrest for simple unsecured default. Keep written hardship proof organized and address statutory court or NACH/cheque notices promptly.",
      },
      {
        title: "Clear RBI Recovery Boundaries",
        summary: "Fair Practices Code rules govern timing, identification, and privacy.",
        detail:
          "Regulated lenders and agents must limit outreach to 8:00 AM–7:00 PM, refrain from verbal abuse, and avoid contacting relatives, friends, or employers regarding personal debt balances.",
      },
      {
        title: "NPA Timing Drives Settlement Readiness",
        summary: "Compromise policies typically activate after 90-day delinquency.",
        detail:
          "Banks evaluate internal compromise settlements once accounts transition to NPA classification and documented hardship confirms that standard EMI recovery is unworkable.",
      },
      {
        title: "Bureau Recovery Takes Patient Discipline",
        summary: "Settlement stops recurring defaults so financial rebuilding can begin.",
        detail:
          "While settled accounts are marked 'Settled' on credit reports, eliminating runaway penalty balances allows borrowers to stabilize cash flow and rebuild score profiles gradually via secured credit.",
      },
    ],
    benefitsBadge: "Structured Representation",
    benefitsTitle: "Why Organized Case Strategy Protects Distressed Borrowers",
    benefitsDescription:
      "Preparing complete hardship records, verifying lender correspondence carefully, and pacing negotiations properly protects borrowers from hasty verbal deals and unnecessary escalation.",
    benefitsPrimaryCta: "Book Free Evaluation",
    benefitsSecondaryCta: "Browse Borrower FAQs",
  },
  borrowerRights: {
    badge: "RBI Compliance Awareness",
    heading: "Fundamental Borrower Protections Under RBI Norms",
    subheading:
      "Financial difficulty never cancels personal dignity. Regulated lenders and recovery agencies remain bound by strict conduct rules.",
    rights: [
      {
        title: "Strict 8 AM – 7 PM Contact Window",
        desc: "Collection outreach outside regulated daytime hours violates Fair Practices directions.",
      },
      {
        title: "Confidentiality From Third Parties",
        desc: "Lenders cannot disclose overdue loan balances to family members, neighbors, or HR departments.",
      },
      {
        title: "Zero Tolerance for Intimidation",
        desc: "Threats, abusive calls, or false police claims can be escalated immediately to bank Nodal Officers.",
      },
      {
        title: "Verifiable Written Terms Only",
        desc: "Insist on official lender sanction letters and bank-account payment receipts rather than verbal deals.",
      },
      {
        title: "Access to Ombudsman Redressal",
        desc: "Unresolved misconduct complaints against banks or NBFCs can be filed with the RBI Integrated Ombudsman.",
      },
    ],
    helpCardBadge: "Prompt Guidance",
    helpCardTitle: "Facing Repeated Recovery Calls?",
    helpCardDescription:
      "Learn how to log infractions cleanly, draft formal compliance replies, and channel lender contact properly.",
    helpCardCta: "Get Protection Guidance",
  },
  journeyCopy: {
    badge: "5-Stage Roadmap",
    heading: "How Your Debt Resolution Progresses",
    subheading:
      "A clear, calm workflow taking borrowers from collection stress toward written bank settlement and closure.",
    stepPrefix: "Stage",
    ctaLabel: "Start Free Evaluation",
  },
  statsTrust: {
    showStats: true,
    trustHeading: "Service & Confidentiality Commitments",
    showRatingMicrodata: false,
    badges: [
      {
        kind: "compliance",
        title: "RBI Guidelines Focus",
        subtitle: "Fair Practices Compliant Process",
      },
      {
        kind: "security",
        title: "Encrypted Inquiry Desk",
        subtitle: "Strict Borrower Privacy",
      },
      {
        kind: "panel",
        title: "Written OTS & NOC Check",
        subtitle: "Bank-Only Direct Payments",
      },
      {
        kind: "panel",
        title: "Zero Advance Promises",
        subtitle: "Honest Feasibility Review",
      },
    ],
  },
  pageCopy: {
    headerTopNote: "Confidential Debt Resolution & Borrower Rights Guidance",
    headerBadge: "PAN-India Desk",
    headerDropdownTitle: "Resolution Advisory Categories",
    headerDropdownSubtitle: "Structured compromise guidance across loan products",
    headerCtaLabel: "Free Consultation",
    footerComplianceBadge: "Ethical, RBI-Compliant Debt Resolution Advisory",
    whatsappGreeting:
      "Hello, I visited loansettlementexpert.com and would like confidential consultation regarding my loan settlement options.",
    aboutPage: {
      metaTitle: `About ${COM_NAME} | Independent Debt Advisory (.com)`,
      metaDescription:
        "Discover how loansettlementexpert.com helps borrowers navigate overdue personal loans, credit cards, and lender OTS closure across India.",
      badge: "Advisory Mission & Ethics",
      heading: `About ${COM_NAME}`,
      intro:
        "Dedicated to calm, transparent borrower guidance, RBI compliance awareness, and documented debt resolution across India.",
      pillarsHeading: "Core Advisory Principles",
      pillars: [
        {
          title: "Honest Feasibility Review",
          desc: "Clear evaluation of hardship reality and lender rules without exaggerated claims.",
        },
        {
          title: "Strict Borrower Privacy",
          desc: "Discreet document handling protecting your personal and workplace dignity.",
        },
        {
          title: "Documented Verification",
          desc: "Every step prioritizes written lender sanction letters and final bank NOCs.",
        },
      ],
    },
    servicesPage: {
      metaTitle: "Loan & Debt Settlement Advisory Categories | loansettlementexpert.com",
      metaDescription:
        "Explore settlement guidance across personal loans, credit cards, business loans, digital apps, secured mortgages, and anti-harassment support.",
      badge: "Advisory Categories",
      heading: "Loan Settlement & Debt Relief Guidance",
      intro:
        "Structured borrower support designed around written lender verification, RBI Fair Practices protection, and realistic compromise closure.",
      ctaButtonLabel: "View Service Guide",
    },
    testimonialsPage: {
      metaTitle: `Client Review & Verification Policy | ${COM_NAME}`,
      metaDescription:
        "How loansettlementexpert.com verifies borrower case outcomes and privacy standards before publishing client feedback.",
      badge: "Transparency & Privacy",
      heading: "Client Review & Case Verification Policy",
      intro:
        "We publish borrower reviews on loansettlementexpert.com only after final bank No Dues Certificate closure and explicit written client consent.",
      emptyNoticeTitle: "Verified .com Client Feedback Publishing Soon",
      emptyNoticeBody:
        "To protect strict borrower confidentiality and avoid fabricated testimonials, loansettlementexpert.com is currently indexing case reviews only after completed NOC verification and signed consent. Speak with our advisors directly for walkthrough examples matching your lender category.",
    },
    faqPage: {
      metaTitle: `Loan Settlement FAQs | ${COM_NAME}`,
      metaDescription:
        "Answers covering OTS eligibility, RBI recovery agent timings, credit bureau effects, and documentation requirements across India.",
      badge: "Borrower FAQ Hub",
      heading: "Frequently Asked Questions",
      intro:
        "Direct, factual answers covering compromise settlements, RBI borrower safeguards, and credit closure verification.",
    },
    blogPage: {
      metaTitle: "Borrower Legal Guides & OTS Insights | loansettlementexpert.com",
      metaDescription:
        "Educational guides explaining RBI recovery rules, One-Time Settlements, credit card arrears, and civil vs. statutory default rights.",
      badge: "Educational Library",
      heading: "Debt Resolution Guides & Regulatory Insights",
      intro:
        "Plain-language guides covering compromise settlements, collection conduct rules, and practical steps toward financial recovery.",
      cardTag: "Borrower Guide",
      cardCta: "Read Article",
    },
    joinTeamPage: {
      metaTitle: `Careers & Advisory Openings | ${COM_NAME}`,
      metaDescription:
        "Explore career roles supporting distressed borrowers with ethical debt settlement guidance and banking compliance research.",
      badge: "Join Our Practice",
      heading: "Work With an Ethical Borrower Advocacy Team",
      intro:
        "We look for thoughtful advisors, documentation specialists, and consumer finance researchers dedicated to transparent debt relief.",
      ctaTitle: "Interested in Joining Our Desk?",
      ctaBody:
        "Email your CV alongside a brief note describing your experience in banking resolution, legal research, or client advisory.",
    },
    contactPage: {
      metaTitle: `Free Case Review & Contact | ${COM_NAME}`,
      metaDescription:
        "Connect confidentially with Loan Settlement Expert (.com) for a free evaluation of overdue loans, credit cards, and recovery calls.",
      badge: "Confidential Case Review",
      heading: "Request a Confidential Debt Consultation",
      intro:
        "Facing mounting EMIs, card arrears, or repeated collection reminders? Submit our secure form for calm, realistic guidance.",
    },
    termsPage: {
      metaTitle: `Terms of Use | ${COM_NAME}`,
      metaDescription:
        "Read the advisory scope, client responsibilities, and legal disclaimers governing loansettlementexpert.com.",
      badge: "Terms & Disclosures",
      heading: "Terms of Service & Disclosures",
      intro:
        "Clear terms defining our independent consultancy role, lender payment procedures, and realistic settlement expectations.",
      noticeHeading: "Important Advisory Notice:",
    },
    privacyPage: {
      metaTitle: `Privacy Policy | ${COM_NAME}`,
      metaDescription:
        "How loansettlementexpert.com safeguards borrower consultation inquiries, personal files, and data deletion requests.",
      badge: "Borrower Confidentiality",
      heading: "Privacy & Data Protection Policy",
      intro:
        "How we protect inquiry records, prevent unauthorized disclosure, and respect borrower privacy rights.",
      officerHeading: "Privacy Desk Contact:",
    },
    editorialPolicyPage: {
      metaTitle: "Editorial Standards & Fact-Checking Policy | loansettlementexpert.com",
      metaDescription:
        "Learn how loansettlementexpert.com verifies banking guidance against active RBI directions and maintains strict YMYL accuracy.",
      badge: "Editorial Standards",
      heading: "Editorial Standards & Content Review Policy",
      intro:
        "Accurate financial and legal information is essential when borrowers navigate hardship. Every guide on loansettlementexpert.com follows transparent accuracy checkpoints.",
      lastUpdatedDisplay: "December 28, 2026",
      lastUpdatedIso: "2026-12-28",
      publishedDisplay: "December 28, 2026",
      publishedIso: "2026-12-28",
      missionParagraphs: [
        "loansettlementexpert.com publishes plain-language borrower education centered strictly on documented reality. We avoid sensational promises of effortless loan forgiveness and instead explain realistic compromise rules, verification steps, and statutory obligations.",
      ],
      boardIntro:
        "All guides published on loansettlementexpert.com are reviewed internally for consistency with Indian banking norms:",
      boards: [
        {
          title: "Regulatory Compliance Review",
          desc: "Cross-checks descriptions of recovery timings, third-party privacy, and grievance escalation against published RBI Fair Practices guidelines.",
        },
        {
          title: "Documentation Accuracy Check",
          desc: "Verifies settlement sanction steps, direct lender payment rules, and No Dues Certificate workflows before publication.",
        },
      ],
      verificationItems: [
        {
          label: "Primary Regulatory Sources:",
          text: "Statements regarding collection conduct and Ombudsman escalation align with official RBI notifications.",
        },
        {
          label: "No Guaranteed Outcome Claims:",
          text: "Editorial examples emphasize that waivers vary case-by-case based on hardship documentation and bank policy.",
        },
      ],
      additionalSections: [
        {
          title: "4. Corrections & Policy Updates",
          body: "Whenever RBI rules or statutory procedures change, our editorial team updates affected guides promptly to prevent stale guidance.",
        },
        {
          title: "5. Independence Disclosure",
          body: "loansettlementexpert.com is an independent advisory platform—not affiliated with any bank, NBFC, or government body.",
        },
      ],
      correctionsPrompt: "To suggest a correction or report outdated information, contact",
    },
    ctaCopy: {
      badge: "Confidential • RBI-Aligned • Transparent",
      ctaLabel: "Request Free Case Review",
      footnote: "Zero upfront consultation cost • Strict privacy • Honest guidance",
    },
  },
  llmsTxt: `# Loan Settlement Expert (loansettlementexpert.com)

> Independent financial consultancy and debt resolution guidance platform in India helping borrowers navigate One-Time Settlements (OTS), overdue credit card dues, and RBI Fair Practices borrower rights.

## Overview
${COM_URL} supports distressed borrowers experiencing verified financial hardship (career loss, health emergencies, or business downturns) in structuring practical lender settlement discussions and verifying official No Dues Certificates (NOC).

## Core Advisory Categories
- [Loan Settlement Services](${COM_URL}/services/loan-settlement-services)
- [Personal Loan Settlement](${COM_URL}/services/personal-loan-settlement)
- [Credit Card Debt Settlement](${COM_URL}/services/credit-card-debt-settlement)
- [Business Loan Settlement](${COM_URL}/services/business-loan-settlement)
- [Application Based Loan Settlement](${COM_URL}/services/application-based-loan-settlement)
- [Home Loan Settlement](${COM_URL}/services/home-loan-settlement)
- [Loan Against Property Settlement](${COM_URL}/services/loan-against-property-settlement)
- [Vehicle Loan Settlement](${COM_URL}/services/vehicle-loan-settlement)
- [Education Loan Settlement](${COM_URL}/services/education-loan-settlement)
- [Credit Rebuilding](${COM_URL}/services/credit-rebuilding)
- [Anti Harassment Support](${COM_URL}/services/anti-harassment-support)

## Essential Pages
- [About Us](${COM_URL}/about)
- [Borrower Guides](${COM_URL}/blog)
- [FAQs](${COM_URL}/faq)
- [Editorial Policy](${COM_URL}/editorial-policy)
- [Contact](${COM_URL}/contact)

## Contact
- Website: ${COM_URL}
- Email: ${COM_EMAIL}
- Phone: ${COM_PHONE}
`,
  llmsFullTxt: `# Loan Settlement Expert (loansettlementexpert.com) — Full Context

> Independent guidance on lawful One-Time Settlements, borrower privacy rights under RBI directions, and bank NOC verification in India.

## Identity
- Domain: ${COM_URL}
- Name: ${COM_NAME}
- Email: ${COM_EMAIL}
- Helpline: ${COM_PHONE}
- Service Scope: PAN-India online debt advisory

## Core Principles
1. Audit total principal, accrued penalties, and affordability cleanly before negotiation.
2. Document genuine hardship factually (no fabricated records or exaggerated claims).
3. Protect borrower rights under RBI Fair Practices rules (8 AM–7 PM contact hours, zero third-party shaming).
4. Remit funds solely after verifying written bank letterhead settlement sanction letters.
5. Follow through until receipt of final No Dues Certificate (NOC).

## Editorial Standards
Detailed review guidelines are published at ${COM_URL}/editorial-policy.
`,
};
