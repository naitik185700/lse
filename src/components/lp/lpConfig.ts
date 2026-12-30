/**
 * Default constants for the Loan Settlement Expert paid-marketing landing page (/lp).
 * Live `.in` site values from CMS / siteConfig always take precedence when available.
 */
export const LP_CONFIG = {
  brandName: "Loan Settlement Expert",
  legalEntityName: "Loan Settlement Expert",
  liveOrigin: "https://loansettlementexpert.in",
  canonicalUrl: "https://loansettlementexpert.in/contact",
  apiEndpoint: "/api/leads",
  thankYouPath: "/thank-you",
  logoPath: "/images/lsa-logo.webp",
  officialPhone: "+91-92203 60824",
  officialPhoneRaw: "919220360824",
  officialEmail: "info@loansettlementexpert.in",
  officialAddress:
    "Plot No. 38p, Saraswati Kunj, 1, Golf Course Rd, Sector 54, Gurugram, Haryana 122001",
  zohoFormUrl:
    "https://forms.zohopublic.in/guardianlegalsgm1/form/ConsultOurExpertsNow/formperma/wn_1pnWBS5Z0wCplXYOzG-uLMiEFY-hEHJbVahALAKo",
  headerTagline: "Loan Settlement & Borrower Protection Advisory • Pan-India",
  formMandatoryNote:
    "Note: We do not provide loans — we only help in legal debt resolution and loan settlement.",
  calculatorDisclaimer:
    "*Illustrative estimate only. Settlement eligibility, waivers, and timelines are decided strictly by your lender based on documented financial hardship.",
} as const;

export interface RepaymentStatusOption {
  id: string;
  label: string;
  ratio: number;
  helper: string;
}

export const REPAYMENT_STATUS_OPTIONS: readonly RepaymentStatusOption[] = [
  {
    id: "overdue_90_plus",
    label: "Overdue 90+ Days (NPA / Recovery Stage)",
    ratio: 0.5,
    helper: "Illustrative 50% OTS benchmark based on common distressed NPA discussions.",
  },
  {
    id: "missed_1_2_emi",
    label: "1–2 EMIs Missed (Early Financial Hardship)",
    ratio: 0.6,
    helper: "Illustrative 60% settlement/restructuring benchmark for early-stage hardship.",
  },
  {
    id: "min_due_restructuring",
    label: "Paying Minimum Due / Exploring Restructuring",
    ratio: 0.75,
    helper: "Illustrative 75% benchmark when accounts are current or under restructuring review.",
  },
];

export const HERO_BENEFITS = [
  {
    title: "Personal Loans, Credit Cards & Digital Loan Apps",
    description:
      "Case-by-case distress evaluation and structured lender communication strategy aligned to your financial reality.",
  },
  {
    title: "Anti-Harassment Legal Support",
    description:
      "Practical guidance on documenting unlawful recovery calls, verifying fake notices, and filing RBI CMS / Cyber Crime complaints.",
  },
  {
    title: "Direct Lender Payment Rule",
    description:
      "Pay approved OTS amounts directly into your lender loan or credit card account — never to a middleman or personal UPI/QR.",
  },
  {
    title: "Honest, Transparent Disclosures",
    description:
      "No false waiver guarantees or fixed timelines; clear, realistic guidance on CIBIL bureau reporting and lender policies.",
  },
] as const;

export const TRUST_PILLS = [
  "Pan-India Representation",
  "Strict Data Privacy",
  "Advocate & Advisory Panel",
] as const;

export const PROCESS_STEPS = [
  {
    stepNumber: "STEP 01",
    title: "Confidential Case Evaluation",
    description:
      "Review loan details, overdue duration, and genuine hardship context — evaluating OTS settlement versus restructuring or legal notice defense.",
  },
  {
    stepNumber: "STEP 02",
    title: "Lender Dialogue & Anti-Harassment",
    description:
      "Guidance on RBI Fair Practices recovery boundaries (8 AM–7 PM window), documenting unlawful calls or fake notices, and submitting formal hardship representations.",
  },
  {
    stepNumber: "STEP 03",
    title: "Written OTS Letter & Direct Payment",
    description:
      "Verify written One-Time Settlement terms on official bank or NBFC letterhead before paying directly into your lender account and obtaining a No Dues Certificate (NDC).",
  },
] as const;

export const MAJOR_LENDERS_COVERED = [
  "HDFC Bank",
  "State Bank of India (SBI)",
  "ICICI Bank",
  "Axis Bank",
  "Kotak Mahindra Bank",
  "Bajaj Finserv",
  "IDFC FIRST Bank",
  "IndusInd Bank",
  "RBL Bank",
  "Tata Capital",
] as const;

export const LP_FAQS = [
  {
    id: "guarantees-and-cibil",
    question: "Are loan waivers, settlement percentages, or timelines guaranteed?",
    answer:
      "No. Eligibility for One-Time Settlement (OTS), final settlement percentages, waivers, and approval timelines are decided solely by your bank or NBFC based on documented financial hardship and internal recovery policies. Additionally, we do not promise instant CIBIL repair or fixed credit score increases — settled accounts are reported to credit bureaus in accordance with lender and bureau rules.",
  },
  {
    id: "direct-payment-rule",
    question: "Where do I pay the approved settlement money?",
    answer:
      "Always pay directly into your official bank or NBFC loan or credit card account — never to an advisor, third-party intermediary, or personal UPI/QR code. Before making any settlement payment, always insist on verifying a written OTS sanction letter issued on official lender letterhead and preserve the payment receipt and subsequent No Dues Certificate (NDC).",
  },
  {
    id: "harassment-support",
    question: "How do you help with digital loan app or recovery-agent harassment?",
    answer:
      "We help borrowers assert rights aligned with RBI Fair Practices guidelines — including recovery calling window norms (8:00 AM to 7:00 PM), prohibition of third-party shaming or contact-list/photo harvesting by digital lending apps, and systematic evidence logging. Where unlawful conduct occurs, we guide formal escalation to the lender's Grievance Redressal Officer, the RBI Complaint Management System (CMS), and the National Cyber Crime Portal (cybercrime.gov.in).",
  },
  {
    id: "after-submission",
    question: "What happens immediately after I submit the consultation form?",
    answer:
      "Your submission is securely logged with Loan Settlement Expert and you are redirected to our confirmation page (loansettlementexpert.in/thank-you). A case advisor reviews your unsecured loan summary and calls you on your provided mobile number during consultation hours to discuss lawful options confidentially.",
  },
] as const;

export const UTM_PARAM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
] as const;
