"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  TrendingUp,
  Users,
  GitBranch,
  Briefcase,
  Scale,
  FileWarning,
  FileText,
  Clock,
  FileSignature,
  Send,
  ShieldAlert,
  CreditCard,
  Sliders,
  UserCog,
  CalendarClock,
  RefreshCw,
  Globe,
  Wrench,
  MessageSquareQuote,
  HelpCircle,
  Video,
  Newspaper,
  ArrowRightLeft,
  BookOpen,
  Sparkles,
  Search,
  Megaphone,
  FolderLock,
  ShieldCheck,
  PhoneCall,
  Lock,
  Activity,
  Database,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from "lucide-react";
import type { Permission, RoleName } from "@shared/types/domain";
import { useAdminDomain } from "@/components/providers/AdminDomainProvider";
import DomainSwitchBar from "@/components/ui/DomainSwitchBar";

interface NavItem {
  label: string;
  href: string;
  permission: Permission;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Executive",
    items: [
      { label: "Overview", href: "/dashboard", permission: "dashboard:view", icon: LayoutDashboard },
      { label: "CEO Intelligence", href: "/dashboard/ceo", permission: "ceo:view", icon: TrendingUp },
    ],
  },
  {
    title: "Lead Operations",
    items: [
      { label: "All Leads", href: "/dashboard/leads", permission: "leads:read", icon: Users },
      {
        label: "Lead Distribution",
        href: "/dashboard/leads/distribution",
        permission: "leads:distribute",
        icon: GitBranch,
      },
    ],
  },
  {
    title: "Debt-Resolution CRM",
    items: [
      { label: "Clients & Loans", href: "/dashboard/crm/clients", permission: "crm:clients", icon: Briefcase },
      { label: "Legal Cases", href: "/dashboard/crm/legal-cases", permission: "crm:legal", icon: Scale },
      { label: "Bank Notices", href: "/dashboard/crm/notices", permission: "crm:legal", icon: FileWarning },
      { label: "Legal Replies", href: "/dashboard/crm/replies", permission: "crm:legal", icon: FileText },
      { label: "Deadlines", href: "/dashboard/crm/deadlines", permission: "crm:legal", icon: Clock },
      { label: "Agreements", href: "/dashboard/crm/agreements", permission: "crm:clients", icon: FileSignature },
      {
        label: "Intimation Letters",
        href: "/dashboard/crm/intimation-letters",
        permission: "crm:legal",
        icon: Send,
      },
      {
        label: "Anti-Harassment Desk",
        href: "/dashboard/crm/harassment",
        permission: "crm:harassment",
        icon: ShieldAlert,
      },
      { label: "Payments & Receipts", href: "/dashboard/crm/payments", permission: "crm:payments", icon: CreditCard },
      {
        label: "Financial Settings",
        href: "/dashboard/crm/financial-settings",
        permission: "crm:financial_settings",
        icon: Sliders,
      },
      { label: "Employees & Quotas", href: "/dashboard/crm/employees", permission: "crm:employees", icon: UserCog },
      { label: "Follow-Ups", href: "/dashboard/crm/follow-ups", permission: "leads:read", icon: CalendarClock },
      { label: "Zoho Form Sync", href: "/dashboard/crm/zoho", permission: "crm:zoho", icon: RefreshCw },
    ],
  },
  {
    title: "Website CMS",
    items: [
      { label: "Website & Branding", href: "/dashboard/website", permission: "cms:write", icon: Globe },
      { label: "Services", href: "/dashboard/services", permission: "cms:write", icon: Wrench },
      {
        label: "Testimonials",
        href: "/dashboard/testimonials",
        permission: "cms:write",
        icon: MessageSquareQuote,
      },
      { label: "FAQs", href: "/dashboard/faq", permission: "cms:write", icon: HelpCircle },
      { label: "Videos", href: "/dashboard/videos", permission: "cms:write", icon: Video },
      { label: "Media & Press", href: "/dashboard/media-press", permission: "cms:write", icon: Newspaper },
      { label: "301 Redirects", href: "/dashboard/redirects", permission: "cms:write", icon: ArrowRightLeft },
    ],
  },
  {
    title: "Content & SEO",
    items: [
      { label: "Blog Workflow", href: "/dashboard/blog", permission: "blog:read", icon: BookOpen },
      { label: "AI Content Studio", href: "/dashboard/ai-blog", permission: "blog:write", icon: Sparkles },
      { label: "SEO Intelligence", href: "/dashboard/seo", permission: "seo:read", icon: Search },
      { label: "Campaigns", href: "/dashboard/campaigns", permission: "seo:read", icon: Megaphone },
    ],
  },
  {
    title: "Vault & Governance",
    items: [
      { label: "Signed Documents", href: "/dashboard/documents", permission: "documents:read", icon: FolderLock },
      { label: "Legal Compliance", href: "/dashboard/legal", permission: "compliance:manage", icon: ShieldCheck },
      { label: "Voice AI Desk", href: "/dashboard/voice-ai", permission: "voice_ai:manage", icon: PhoneCall },
    ],
  },
  {
    title: "System Admin",
    items: [
      { label: "Users & RBAC", href: "/dashboard/users", permission: "users:manage", icon: Users },
      { label: "Security & 2FA", href: "/dashboard/security", permission: "security:manage", icon: Lock },
      { label: "Audit Logs", href: "/dashboard/audit", permission: "audit:read", icon: Activity },
      { label: "Database Health", href: "/dashboard/database", permission: "database:manage", icon: Database },
    ],
  },
];

export default function AdminShell({
  user,
  permissions,
  publicSiteUrl,
  publicComSiteUrl,
  children,
}: {
  user: { id: string; name: string; email: string; role: RoleName; department: string };
  permissions: Permission[];
  publicSiteUrl: string;
  publicComSiteUrl: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { domain } = useAdminDomain();
  const [drawerOpenPath, setDrawerOpenPath] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const activePublicUrl = domain === "com" ? publicComSiteUrl : publicSiteUrl;

  const mobileOpen = drawerOpenPath === pathname;

  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => permissions.includes(item.permission)),
  })).filter((g) => g.items.length > 0);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  const renderNav = (onNavigate?: () => void) => (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100">
      <div className="px-5 py-4 border-b border-slate-800 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center flex-shrink-0">
          <ShieldCheck className="w-5 h-5 text-emerald-400" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-400 truncate">
            Loan Settle Experts
          </p>
          <p className="text-[11px] text-slate-400 truncate">Admin & CMS Control</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Admin Navigation">
        {visibleGroups.map((group) => (
          <div key={group.title}>
            <p className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              {group.title}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/dashboard"
                    ? pathname === "/dashboard"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                        active
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "text-slate-300 hover:bg-slate-900 hover:text-white"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 flex-shrink-0 ${
                          active ? "text-emerald-100" : "text-slate-400"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-800 bg-slate-900/60">
        <div className="px-2 py-1.5">
          <p className="text-xs font-semibold text-white truncate">{user.name}</p>
          <p className="text-[11px] text-emerald-400 font-medium truncate">
            {user.role.replace(/_/g, " ")}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 flex-shrink-0 border-r border-slate-800 sticky top-0 h-screen">
        {renderNav()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setDrawerOpenPath(null)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">
            <button
              type="button"
              onClick={() => setDrawerOpenPath(null)}
              aria-label="Close navigation drawer"
              className="absolute top-3.5 right-3 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 z-20"
            >
              <X className="w-5 h-5" />
            </button>
            {renderNav(() => setDrawerOpenPath(null))}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpenPath(pathname)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-emerald-700">
                Loan Settle Experts • Operations Portal
              </p>
              <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <DomainSwitchBar compact />

            <a
              href={activePublicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <span>Public .{domain.toUpperCase()}</span>
              <ExternalLink className="w-3.5 h-3.5 text-emerald-600" />
            </a>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
            >
              <LogOut className="w-3.5 h-3.5 text-emerald-400" />
              <span>{loggingOut ? "Signing out..." : "Logout"}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
