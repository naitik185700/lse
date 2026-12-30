export type SiteDomain = "in" | "com";

export interface DomainSocialLinks {
  linkedin?: string;
  twitter?: string;
  facebook?: string;
  instagram?: string;
  youtube?: string;
}

export interface DomainSeoMeta {
  defaultTitle: string;
  titleTemplate: string;
  defaultDescription: string;
  ogTitle: string;
  ogDescription: string;
  ogImage?: string;
  twitterTitle: string;
  twitterDescription: string;
  keywords: string[];
  locale: string;
  googleSiteVerification?: string;
  jsonLdDescription: string;
  jsonLdKnowsAbout: string[];
  jsonLdLocality: string;
  jsonLdRegion: string;
  jsonLdCountry: string;
  jsonLdGeo?: { latitude: string; longitude: string };
  jsonLdAggregateRating?: {
    ratingValue: string;
    reviewCount: string;
    bestRating: string;
    worstRating: string;
  };
  jsonLdAuthor?: {
    name: string;
    jobTitle: string;
    description: string;
  };
  authorUrlName?: string;
  publishedIso: string;
  modifiedDisplay: string;
}

export interface DomainHeroCopy {
  badge: string;
  description: string;
  primaryCtaLabel: string;
}

export interface DomainAboutCopy {
  badge: string;
  highlights: Array<{ title: string; description: string }>;
  readMoreLabel: string;
  zohoTitle: string;
  zohoSubtitle: string;
}

export interface DomainServicesSectionCopy {
  badge: string;
  heading: string;
  subheading: string;
  cardBadge: string;
  ctaHeading: string;
  ctaSubheading: string;
  ctaLabel: string;
}

export interface DomainGuideContent {
  badge: string;
  heading: string;
  subheading: string;
  authorByline?: {
    roleLabel: string;
    verifiedBadge: string;
    name: string;
    credentials: string;
    publishedDate: string;
    publishedIso: string;
    modifiedDate: string;
    modifiedIso: string;
    bioPrefix: string;
    bioText: string;
    policyLinkLabel: string;
  };
  comparisonTitle: string;
  comparisonItems: Array<{
    title: string;
    status: string;
    desc: string;
    tone: "rose" | "amber" | "emerald";
  }>;
  documentsTitle: string;
  documentsSubtitle: string;
  essentialDocuments: Array<{ step: string; name: string; detail: string }>;
  insightsBadge: string;
  insightsTitle: string;
  insightsSubtitle: string;
  legalInsights: Array<{ title: string; summary: string; detail: string }>;
  benefitsBadge: string;
  benefitsTitle: string;
  benefitsDescription: string;
  benefitsPrimaryCta: string;
  benefitsSecondaryCta: string;
}

export interface DomainBorrowerRightsContent {
  badge: string;
  heading: string;
  subheading: string;
  rights: Array<{ title: string; desc: string }>;
  helpCardBadge: string;
  helpCardTitle: string;
  helpCardDescription: string;
  helpCardCta: string;
}

export interface DomainJourneyCopy {
  badge: string;
  heading: string;
  subheading: string;
  stepPrefix: string;
  ctaLabel: string;
}

export interface DomainStatsTrustContent {
  showStats: boolean;
  trustHeading: string;
  badges: Array<{
    kind: "rating" | "compliance" | "security" | "panel";
    title: string;
    subtitle: string;
    ratingValue?: string;
    bestRating?: string;
    reviewCount?: string;
  }>;
  showRatingMicrodata: boolean;
}

export interface DomainPageCopy {
  headerTopNote: string;
  headerBadge: string;
  headerDropdownTitle: string;
  headerDropdownSubtitle: string;
  headerCtaLabel: string;
  footerComplianceBadge: string;
  whatsappGreeting: string;
  aboutPage: {
    metaTitle: string;
    metaDescription: string;
    badge: string;
    heading: string;
    intro: string;
    pillarsHeading: string;
    pillars: Array<{ title: string; desc: string }>;
  };
  servicesPage: {
    metaTitle: string;
    metaDescription: string;
    badge: string;
    heading: string;
    intro: string;
    ctaButtonLabel: string;
  };
  testimonialsPage: {
    metaTitle: string;
    metaDescription: string;
    badge: string;
    heading: string;
    intro: string;
    emptyNoticeTitle?: string;
    emptyNoticeBody?: string;
  };
  faqPage: {
    metaTitle: string;
    metaDescription: string;
    badge: string;
    heading: string;
    intro: string;
  };
  blogPage: {
    metaTitle: string;
    metaDescription: string;
    badge: string;
    heading: string;
    intro: string;
    cardTag: string;
    cardCta: string;
  };
  joinTeamPage: {
    metaTitle: string;
    metaDescription: string;
    badge: string;
    heading: string;
    intro: string;
    ctaTitle: string;
    ctaBody: string;
  };
  contactPage: {
    metaTitle: string;
    metaDescription: string;
    badge: string;
    heading: string;
    intro: string;
  };
  termsPage: {
    metaTitle: string;
    metaDescription: string;
    badge: string;
    heading: string;
    intro: string;
    noticeHeading: string;
  };
  privacyPage: {
    metaTitle: string;
    metaDescription: string;
    badge: string;
    heading: string;
    intro: string;
    officerHeading: string;
  };
  editorialPolicyPage: {
    metaTitle: string;
    metaDescription: string;
    badge: string;
    heading: string;
    intro: string;
    lastUpdatedDisplay: string;
    lastUpdatedIso: string;
    publishedDisplay: string;
    publishedIso: string;
    missionParagraphs: string[];
    boardIntro: string;
    boards: Array<{ title: string; desc: string }>;
    verificationItems: Array<{ label: string; text: string }>;
    additionalSections: Array<{ title: string; body: string }>;
    correctionsPrompt: string;
  };
  ctaCopy: {
    badge: string;
    ctaLabel: string;
    footnote: string;
  };
}

export interface DomainSiteBundle {
  domain: SiteDomain;
  cms: WebsiteCmsData;
  seo: DomainSeoMeta;
  socialLinks: DomainSocialLinks;
  heroCopy: DomainHeroCopy;
  aboutCopy: DomainAboutCopy;
  servicesCopy: DomainServicesSectionCopy;
  guideContent: DomainGuideContent;
  borrowerRights: DomainBorrowerRightsContent;
  journeyCopy: DomainJourneyCopy;
  statsTrust: DomainStatsTrustContent;
  pageCopy: DomainPageCopy;
  llmsTxt: string;
  llmsFullTxt: string;
}

export interface Testimonial {
  id?: string;
  name: string;
  location: string;
  quote: string;
  featuredOnHome?: boolean;
  rating?: number;
  status?: "PUBLISHED" | "DRAFT";
  updatedAt?: string;
}

export interface FAQItem {
  id?: string;
  question: string;
  answer: string;
  category?: string;
  order?: number;
  updatedAt?: string;
}

export interface PolicySection {
  title: string;
  paragraphs: string[];
  items?: string[];
}

export interface HeroSlide {
  id?: string;
  title: string;
  subtitle: string;
  cta: string;
  ctaHref?: string;
  image: string;
}

export interface ServiceSectionStep {
  title: string;
  desc: string;
}

export interface ServiceSection {
  heading: string;
  paragraphs: string[];
  items: string[];
  steps?: ServiceSectionStep[];
}

export interface ServiceDetail {
  slug: string;
  legacyUrl: string;
  title: string;
  h1: string;
  image: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  sections: ServiceSection[];
  active?: boolean;
  updatedAt?: string;
}

export interface HomepageService {
  slug: string;
  title: string;
  image: string;
  summary: string;
  bullets: string[];
}

export type BlogWorkflowStatus =
  | "DRAFT"
  | "LEGAL_REVIEW"
  | "SEO_REVIEW"
  | "APPROVED"
  | "PUBLISHED";

export interface BlogPost {
  id?: string;
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  description: string;
  contentHtml: string;
  readTime: string;
  status?: BlogWorkflowStatus;
  authorName?: string;
  reviewerName?: string;
  targetKeyword?: string;
  seoScore?: number;
  updatedAt?: string;
}

export interface SiteConfig {
  name: string;
  legalName: string;
  tagline: string;
  phone: string;
  phoneRaw: string;
  email: string;
  address: string;
  location: string;
  url: string;
  zohoFormUrl: string;
  whatsappUrl: string;
  disclaimer: string;
  copyrightYear: number;
  designerCredit: string;
  designerUrl: string;
  logoUrl?: string;
  consultationHours?: string;
}

export interface CalculatorDefaults {
  defaultCcDebt: number;
  defaultPlDebt: number;
  defaultTenure: number;
  minTenure: number;
  maxTenure: number;
  waiverRate: number; // e.g. 0.5 means 50% average waiver
  heading: string;
  subheading: string;
}

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  order: number;
  visible: boolean;
}

export interface FooterConfig {
  aboutText: string;
  disclaimerText: string;
  copyrightText: string;
  helplineLabel: string;
}

export interface HomepageSectionConfig {
  heroEnabled: boolean;
  aboutEnabled: boolean;
  calculatorEnabled: boolean;
  servicesEnabled: boolean;
  guideEnabled: boolean;
  journeyEnabled: boolean;
  statsEnabled: boolean;
  testimonialsEnabled: boolean;
  faqEnabled: boolean;
  ctaEnabled: boolean;
  aboutTitle: string;
  ctaTitle: string;
  ctaSubtitle: string;
}

export interface VideoItem {
  id: string;
  title: string;
  embedUrl: string;
  thumbnailUrl?: string;
  category: string;
  duration: string;
  published: boolean;
  createdAt: string;
}

export interface MediaPressItem {
  id: string;
  title: string;
  publication: string;
  url: string;
  publishedDate: string;
  excerpt: string;
  featured: boolean;
}

export interface RedirectRule {
  id: string;
  source: string;
  destination: string;
  permanent: boolean;
  enabled: boolean;
  hits: number;
  createdAt: string;
}

export interface BusinessStat {
  value: number;
  display: string;
  label: string;
}

export interface JourneyStep {
  step: number;
  title: string;
  description: string;
}

export interface WebsiteCmsData {
  siteConfig: SiteConfig;
  heroSlides: HeroSlide[];
  aboutParagraphs: string[];
  journeySteps: JourneyStep[];
  businessStats: BusinessStat[];
  homepageSectionConfig: HomepageSectionConfig;
  navigation: NavigationItem[];
  footer: FooterConfig;
  calculatorDefaults: CalculatorDefaults;
  services: ServiceDetail[];
  homepageServices: HomepageService[];
  homepageTestimonials: Testimonial[];
  testimonials: Testimonial[];
  faqs: FAQItem[];
  blogs: BlogPost[];
  videos: VideoItem[];
  mediaPress: MediaPressItem[];
  redirects: RedirectRule[];
  aboutPageSections: PolicySection[];
  joinTeamSections: PolicySection[];
  termsSections: PolicySection[];
  privacySections: PolicySection[];
  lastPublishedAt: string;
}

// ============================================================
// RBAC & Security Types
// ============================================================
export type RoleName =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "CEO"
  | "SALES_MANAGER"
  | "SALES_EXECUTIVE"
  | "LEGAL_ADVISOR"
  | "ANTI_HARASSMENT_SUPPORT"
  | "COMPLIANCE_MANAGER"
  | "OPERATIONS_MANAGER"
  | "SEO_MANAGER"
  | "SEO_EXECUTIVE"
  | "CONTENT_MANAGER"
  | "CONTENT_WRITER"
  | "TELECALLER"
  | "VIEWER";

export type Permission =
  | "dashboard:view"
  | "ceo:view"
  | "leads:read"
  | "leads:write"
  | "leads:assign"
  | "leads:distribute"
  | "crm:clients"
  | "crm:legal"
  | "crm:harassment"
  | "crm:payments"
  | "crm:financial_settings"
  | "crm:employees"
  | "crm:zoho"
  | "cms:read"
  | "cms:write"
  | "blog:read"
  | "blog:write"
  | "blog:approve"
  | "seo:read"
  | "seo:write"
  | "documents:read"
  | "documents:write"
  | "compliance:manage"
  | "voice_ai:manage"
  | "users:manage"
  | "security:manage"
  | "audit:read"
  | "database:manage";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: RoleName;
  department: string;
  phone?: string;
  passwordHash: string;
  totpEnabled: boolean;
  totpSecretEncrypted?: string;
  active: boolean;
  requirePasswordChange?: boolean;
  failedLoginAttempts: number;
  lockedUntil?: string;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RevokedSessionRecord {
  sessionId?: string;
  userId?: string;
  revokedBeforeIso: string;
  reason: string;
  revokedBy: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorEmail: string;
  actorRole: RoleName | "SYSTEM" | "WEBHOOK" | "PUBLIC_WEB";
  action: string;
  resource: string;
  resourceId?: string;
  details: string;
  ipAddress?: string;
  status: "SUCCESS" | "DENIED" | "ERROR";
}

// ============================================================
// Lead & CRM Types
// ============================================================
export type LeadStatus =
  | "NEW"
  | "CONTACTED"
  | "QUALIFIED"
  | "ONBOARDED"
  | "SETTLED"
  | "CLOSED"
  | "LOST";

export type LeadSource =
  | "WEBSITE_FORM"
  | "ZOHO_FORM"
  | "WHATSAPP"
  | "VOICE_AI"
  | "MANUAL"
  | "CAMPAIGN";

export interface LeadNote {
  id: string;
  authorId: string;
  authorName: string;
  note: string;
  type: "CALL" | "WHATSAPP" | "EMAIL" | "SYSTEM" | "REPEAT_INQUIRY";
  createdAt: string;
}

export interface LeadRecord {
  id: string;
  domain?: SiteDomain;
  fullName: string;
  phone: string;
  phoneNormalized: string;
  email: string;
  loanType: string;
  debtAmount: string;
  debtAmountNumeric: number;
  city: string;
  message: string;
  source: LeadSource;
  status: LeadStatus;
  assignedToId?: string;
  assignedToName?: string;
  registrationFeePaid: number;
  registrationFeeStatus: "PENDING" | "PARTIAL" | "PAID" | "WAIVED";
  duplicateCount: number;
  inquiryHistory: Array<{
    timestamp: string;
    source: LeadSource;
    message: string;
    loanType: string;
    debtAmount: string;
  }>;
  notes: LeadNote[];
  utmCampaign?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LeadDistributionConfig {
  mode: "ROUND_ROBIN" | "WORKLOAD_BALANCED" | "MANUAL";
  autoAssignOnCapture: boolean;
  lastAssignedIndex: number;
  maxActiveLeadsPerAgent: number;
  eligibleRoles: RoleName[];
}

export interface LoanAccount {
  id: string;
  lenderName: string;
  loanType: string;
  accountNumberMasked: string;
  principalOutstanding: number;
  totalOutstanding: number;
  missedEmis: number;
  npaStatus: "STANDARD" | "SMA_1" | "SMA_2" | "NPA" | "WRITTEN_OFF";
  targetSettlementAmount: number;
  settledAmount?: number;
  status: "ACTIVE" | "NEGOTIATING" | "SETTLEMENT_LETTER_RECEIVED" | "CLOSED_NOC";
}

export interface ClientProfile {
  id: string;
  leadId?: string;
  clientCode: string;
  fullName: string;
  phone: string;
  email: string;
  city: string;
  panMasked?: string;
  assignedAdvisorId?: string;
  assignedAdvisorName?: string;
  totalDebt: number;
  estimatedSettlement: number;
  status: "ONBOARDING" | "ACTIVE" | "SETTLED" | "NOC_DELIVERED";
  loanAccounts: LoanAccount[];
  onboardedAt: string;
  updatedAt: string;
}

export interface LegalCase {
  id: string;
  caseNumber: string;
  clientId: string;
  clientName: string;
  lenderName: string;
  caseType:
    | "ARBITRATION"
    | "SECTION_138_NI_ACT"
    | "SARFAESI"
    | "CIVIL_SUIT"
    | "LOK_ADALAT"
    | "CONSUMER_FORUM";
  forumOrCourt: string;
  assignedAdvocate: string;
  nextHearingDate: string;
  status: "OPEN" | "REPLY_FILED" | "HEARING" | "SETTLED" | "DISPOSED";
  summary: string;
  updatedAt: string;
}

export interface BankNotice {
  id: string;
  clientId: string;
  clientName: string;
  lenderName: string;
  noticeType:
    | "DEMAND_NOTICE"
    | "LOAN_RECALL"
    | "ARBITRATION_INVOCATION"
    | "SECTION_138"
    | "SARFAESI_13_2"
    | "CONCILIATION";
  receivedDate: string;
  responseDueDate: string;
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  status: "PENDING_REVIEW" | "REPLY_DRAFTED" | "REPLIED" | "RESOLVED";
  notes: string;
}

export interface LegalReply {
  id: string;
  noticeId: string;
  clientName: string;
  lenderName: string;
  draftedBy: string;
  approvedBy?: string;
  subject: string;
  bodyText: string;
  status: "DRAFT" | "APPROVED" | "DISPATCHED";
  dispatchedAt?: string;
  updatedAt: string;
}

export interface StatutoryDeadline {
  id: string;
  title: string;
  relatedType: "NOTICE" | "LEGAL_CASE" | "OMBUDSMAN" | "SETTLEMENT_PAYMENT";
  relatedId: string;
  clientName: string;
  dueDate: string;
  priority: "NORMAL" | "HIGH" | "URGENT";
  completed: boolean;
  assignedTo: string;
}

export interface ClientAgreement {
  id: string;
  clientId: string;
  clientName: string;
  agreementType: "DEBT_SETTLEMENT_MANDATE" | "LEGAL_REPRESENTATION_POA" | "FEE_ENGAGEMENT";
  retainerFee: number;
  successFeePercent: number;
  signedDate: string;
  status: "DRAFT" | "SENT" | "SIGNED" | "EXPIRED";
}

export interface IntimationLetter {
  id: string;
  clientId: string;
  clientName: string;
  lenderName: string;
  recipientEmailOrAddress: string;
  letterType: "REPRESENTATION_INTIMATION" | "CEASE_HARASSMENT_NOTICE" | "OTS_PROPOSAL";
  sentAt: string;
  deliveryMode: "EMAIL" | "REGISTERED_POST" | "BOTH";
  acknowledgementStatus: "SENT" | "ACKNOWLEDGED" | "ESCALATED";
}

export interface HarassmentCase {
  id: string;
  clientId: string;
  clientName: string;
  phone: string;
  lenderOrAgency: string;
  incidentType:
    | "ODD_HOURS_CALLS"
    | "ABUSIVE_LANGUAGE"
    | "THIRD_PARTY_CONTACT"
    | "UNANNOUNCED_VISIT"
    | "FAKE_POLICE_THREAT";
  severity: "MEDIUM" | "HIGH" | "CRITICAL";
  callBlockingEnabled: boolean;
  ceaseDesistSent: boolean;
  rbiOmbudsmanFiled: boolean;
  cyberComplaintFiled: boolean;
  status: "ACTIVE_INTERVENTION" | "ESCALATED_RBI" | "RESOLVED";
  assignedSpecialist: string;
  notes: string;
  reportedAt: string;
  updatedAt: string;
}

export interface PaymentLedgerEntry {
  id: string;
  receiptNumber: string;
  clientId?: string;
  leadId?: string;
  payerName: string;
  payerEmail?: string;
  payerPhone?: string;
  category: "REGISTRATION_FEE" | "RETAINER_FEE" | "SUCCESS_FEE" | "LEGAL_FILING_FEE";
  amount: number;
  gstAmount: number;
  totalAmount: number;
  paymentMode: "UPI" | "NEFT_RTGS" | "CARD" | "RAZORPAY" | "BANK_TRANSFER";
  transactionRef: string;
  status: "PAID" | "PENDING" | "REFUNDED";
  paidAt: string;
  recordedBy: string;
}

export interface FinancialSettings {
  defaultRegistrationFee: number;
  defaultRetainerFee: number;
  defaultSuccessFeePercent: number;
  gstPercent: number;
  baselineSettlementWaiverRate: number;
  invoicePrefix: string;
  legalEntityName: string;
  gstin: string;
  bankAccountSummary: string;
}

export interface EmployeeStaffProfile {
  id: string;
  userId?: string;
  name: string;
  email: string;
  role: RoleName;
  department: string;
  dailyLeadQuota: number;
  activeAssignedLeads: number;
  callsLogged: number;
  conversionsCount: number;
  active: boolean;
}

export interface FollowUpTask {
  id: string;
  leadOrClientId: string;
  contactName: string;
  phone: string;
  assignedTo: string;
  scheduledAt: string;
  channel: "PHONE_CALL" | "WHATSAPP" | "VIDEO_CONSULT" | "EMAIL";
  purpose: string;
  status: "PENDING" | "COMPLETED" | "MISSED" | "RESCHEDULED";
  outcomeNote?: string;
}

export interface ZohoSyncLog {
  id: string;
  timestamp: string;
  mode: "WEBHOOK" | "INCREMENTAL_SYNC" | "FULL_SYNC";
  recordsProcessed: number;
  newLeads: number;
  duplicatesLogged: number;
  status: "SUCCESS" | "FAILED";
  message: string;
}

export interface ZohoSyncStatus {
  webhookEndpoint: string;
  pollerEnabled: boolean;
  lastSyncAt: string;
  totalIngested: number;
  logs: ZohoSyncLog[];
}

export interface SeoKeyword {
  id: string;
  keyword: string;
  targetUrl: string;
  currentRank: number;
  previousRank: number;
  monthlyVolume: number;
  searchIntent: "COMMERCIAL" | "INFORMATIONAL" | "TRANSACTIONAL";
  competitorGapNote: string;
  clicks30d: number;
  impressions30d: number;
  updatedAt: string;
}

export interface SeoAuditReport {
  id: string;
  runAt: string;
  triggeredBy: string;
  overallScore: number;
  indexedPages: number;
  missingMetaDescriptions: number;
  brokenLinks: number;
  findings: string[];
}

export interface CampaignItem {
  id: string;
  name: string;
  channel: "GOOGLE_ADS" | "META_ADS" | "ORGANIC_SEO" | "WHATSAPP_DRIP" | "YOUTUBE";
  utmCampaign: string;
  budgetInr: number;
  spendInr: number;
  leadsCount: number;
  conversionsCount: number;
  status: "ACTIVE" | "PAUSED" | "COMPLETED";
  startDate: string;
}

export interface DocumentRecord {
  id: string;
  title: string;
  category:
    | "SETTLEMENT_LETTER"
    | "NO_DUES_CERTIFICATE"
    | "LEGAL_NOTICE"
    | "CLIENT_AGREEMENT"
    | "PAYMENT_RECEIPT"
    | "RBI_FILING";
  clientName: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  contentPreviewText: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface ComplianceRecord {
  id: string;
  framework: "RBI_FAIR_PRACTICES" | "BAR_COUNCIL_ETHICS" | "DPDP_ACT" | "CONSUMER_PROTECTION";
  controlTitle: string;
  ownerRole: string;
  status: "COMPLIANT" | "ACTION_REQUIRED" | "UNDER_REVIEW";
  lastReviewedAt: string;
  nextReviewDue: string;
  notes: string;
}

export interface VoiceAiConfig {
  enabled: boolean;
  assistantName: string;
  allowedStartHourIst: number;
  allowedEndHourIst: number;
  languageSupport: string[];
  autoEscalateHarassment: boolean;
  handoverPhone: string;
  systemPromptSummary: string;
  updatedAt: string;
}

export interface VoiceAiCallLog {
  id: string;
  callerPhone: string;
  callerName: string;
  durationSec: number;
  intentDetected: "NEW_SETTLEMENT_INQUIRY" | "HARASSMENT_EMERGENCY" | "CASE_STATUS" | "CALLBACK";
  handedOverToHuman: boolean;
  assignedAgent?: string;
  transcriptSummary: string;
  createdAt: string;
}

export interface LseDatabase {
  version: number;
  cms: WebsiteCmsData;
  comCms?: WebsiteCmsData;
  leads: LeadRecord[];
  leadDistribution: LeadDistributionConfig;
  clients: ClientProfile[];
  legalCases: LegalCase[];
  bankNotices: BankNotice[];
  legalReplies: LegalReply[];
  statutoryDeadlines: StatutoryDeadline[];
  agreements: ClientAgreement[];
  intimationLetters: IntimationLetter[];
  harassmentCases: HarassmentCase[];
  payments: PaymentLedgerEntry[];
  financialSettings: FinancialSettings;
  employees: EmployeeStaffProfile[];
  followUps: FollowUpTask[];
  zohoSync: ZohoSyncStatus;
  seoKeywords: SeoKeyword[];
  seoAudits: SeoAuditReport[];
  campaigns: CampaignItem[];
  documents: DocumentRecord[];
  complianceRecords: ComplianceRecord[];
  voiceAiConfig: VoiceAiConfig;
  voiceAiLogs: VoiceAiCallLog[];
  users: AdminUser[];
  revokedSessions: RevokedSessionRecord[];
  auditLogs: AuditLogEntry[];
}
