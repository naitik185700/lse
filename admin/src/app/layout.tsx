import type { Metadata } from "next";
import "./globals.css";
import { ToastProvider } from "@/components/ui/ToastProvider";

export const metadata: Metadata = {
  title: {
    default: "Loan Settle Experts | Enterprise Admin & CMS Control Center",
    template: "%s | Loan Settle Experts Admin",
  },
  description: "Internal Debt-Resolution CRM, Legal Desk, and CMS Control Center for Loan Settle Experts.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
