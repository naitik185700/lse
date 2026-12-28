import { NextResponse } from "next/server";
import { createOrMergeLead, normalizeIndianPhone } from "@shared/db/store";
import { getSiteConfigForDomain } from "@/lib/get-site-config";
import { getSiteDomain } from "@/lib/get-site-domain";

export async function POST(request: Request) {
  try {
    let domain: "in" | "com";
    try {
      domain = await getSiteDomain();
    } catch {
      return NextResponse.json(
        { success: false, message: "Unconfigured domain host." },
        { status: 421 }
      );
    }

    const site = await getSiteConfigForDomain(domain);
    const body = await request.json();
    const { fullName, phone, email, loanType, debtAmount, city, message, utmCampaign } = body;

    // Server-side validation
    if (!fullName || typeof fullName !== "string" || fullName.trim().length === 0) {
      return NextResponse.json(
        { success: false, message: "Full name is required." },
        { status: 400 }
      );
    }

    const cleanPhone = normalizeIndianPhone(typeof phone === "string" ? phone : "");
    if (cleanPhone.length < 10) {
      return NextResponse.json(
        { success: false, message: "Valid 10-digit phone number is required." },
        { status: 400 }
      );
    }

    const defaultVisitorEmail =
      domain === "com"
        ? "visitor@loansettlementexpert.com"
        : "visitor@loansettlementexpert.in";

    const { lead, isDuplicate } = await createOrMergeLead({
      domain,
      fullName: fullName.trim(),
      phone: cleanPhone,
      email: typeof email === "string" ? email.trim() : "",
      loanType:
        typeof loanType === "string" && loanType.trim()
          ? loanType.trim()
          : "Personal Loan",
      debtAmount: typeof debtAmount === "string" ? debtAmount.trim() : "",
      city: typeof city === "string" ? city.trim() : "",
      message: typeof message === "string" ? message.trim() : "",
      source: "WEBSITE_FORM",
      utmCampaign: typeof utmCampaign === "string" ? utmCampaign.trim() : undefined,
      actorId: `public-web-${domain}`,
      actorEmail:
        typeof email === "string" && email.trim() ? email.trim() : defaultVisitorEmail,
      actorRole: "PUBLIC_WEB",
    });

    // Strict domain-isolated webhook routing so .in and .com destinations never mix
    const webhookUrl =
      domain === "com"
        ? process.env.CRM_WEBHOOK_URL_COM || process.env.LEAD_WEBHOOK_URL_COM
        : process.env.CRM_WEBHOOK_URL_IN ||
          process.env.CRM_WEBHOOK_URL ||
          process.env.LEAD_WEBHOOK_URL;

    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            leadId: lead.id,
            domain,
            siteName: site.cms.siteConfig.name,
            siteUrl: site.cms.siteConfig.url,
            contactEmail: site.cms.siteConfig.email,
            isDuplicate,
            fullName: lead.fullName,
            phone: lead.phoneNormalized,
            email: lead.email,
            loanType: lead.loanType,
            debtAmount: lead.debtAmount,
            city: lead.city,
            message: lead.message,
            source: `LoanSettlementExpert (${domain.toUpperCase()})`,
            timestamp: new Date().toISOString(),
          }),
        });
      } catch (err) {
        console.error("Webhook forwarding error:", err);
      }
    }

    return NextResponse.json(
      {
        success: true,
        domain,
        leadId: lead.id,
        isDuplicate,
        message: "Your consultation request has been submitted successfully.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error processing contact form:", error);
    return NextResponse.json(
      { success: false, message: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
