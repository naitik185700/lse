"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Phone,
  Mail,
  MapPin,
  ChevronDown,
  Menu,
  X,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  UserCheck,
  Building2,
  Smartphone,
  Home as HomeIcon,
  Landmark,
  Car,
  GraduationCap,
  TrendingUp,
  ShieldAlert,
} from "lucide-react";
import { SITE_CONFIG } from "@/data/siteData";
import type {
  DomainPageCopy,
  NavigationItem,
  ServiceDetail,
  SiteConfig,
} from "@shared/types/domain";

const ICON_MAP = [
  ShieldCheck,
  UserCheck,
  CreditCard,
  Building2,
  Smartphone,
  HomeIcon,
  Landmark,
  Car,
  GraduationCap,
  TrendingUp,
  ShieldAlert,
];

const DEFAULT_SERVICE_LINKS = [
  { href: "/services/loan-settlement-services", label: "Loan Settlement Services" },
  { href: "/services/personal-loan-settlement", label: "Personal Loan Settlement" },
  { href: "/services/credit-card-debt-settlement", label: "Credit Card Debt Settlement" },
  { href: "/services/business-loan-settlement", label: "Business Loan Settlement" },
  { href: "/services/application-based-loan-settlement", label: "Application Based Loan Settlement" },
  { href: "/services/home-loan-settlement", label: "Home Loan Settlement" },
  { href: "/services/loan-against-property-settlement", label: "Loan Against Property Settlement" },
  { href: "/services/vehicle-loan-settlement", label: "Vehicle Loan Settlement" },
  { href: "/services/education-loan-settlement", label: "Education Loan Settlement" },
  { href: "/services/credit-rebuilding", label: "Credit Rebuilding" },
  { href: "/services/anti-harassment-support", label: "Anti Harassment Support" },
];

export default function Header({
  siteConfig = SITE_CONFIG,
  navigation,
  services,
  copy,
}: {
  siteConfig?: SiteConfig;
  navigation?: NavigationItem[];
  services?: ServiceDetail[];
  copy?: Pick<
    DomainPageCopy,
    | "headerTopNote"
    | "headerBadge"
    | "headerDropdownTitle"
    | "headerDropdownSubtitle"
    | "headerCtaLabel"
  >;
}) {
  const [mobileOpenPath, setMobileOpenPath] = useState<string | null>(null);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  const mobileMenuOpen = mobileOpenPath === pathname;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems =
    navigation && navigation.length > 0
      ? navigation.filter((n) => n.visible).sort((a, b) => a.order - b.order)
      : [
          { id: "home", label: "Home", href: "/", order: 1, visible: true },
          { id: "about", label: "About Us", href: "/about", order: 2, visible: true },
          { id: "services", label: "Services", href: "/services", order: 3, visible: true },
          { id: "testimonials", label: "Client Testimonials", href: "/testimonials", order: 4, visible: true },
          { id: "faq", label: "FAQs", href: "/faq", order: 5, visible: true },
          { id: "blog", label: "Blog", href: "/blog", order: 6, visible: true },
          { id: "careers", label: "Join Our Team", href: "/join-our-team", order: 7, visible: true },
        ];

  const serviceLinks =
    services && services.length > 0
      ? services
          .filter((s) => s.active !== false)
          .map((s) => ({ href: `/services/${s.slug}`, label: s.title }))
      : DEFAULT_SERVICE_LINKS;

  return (
    <header className="w-full sticky top-0 z-50 bg-white transition-all duration-200">
      {/* Top Notification / Info Bar */}
      <div className="bg-[#0B1B28] text-white text-xs border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-y-2">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <a
              href={`tel:${siteConfig.phoneRaw}`}
              className="flex items-center gap-1.5 hover:text-[#B69A6A] transition-colors"
              aria-label={`Call ${siteConfig.name}`}
            >
              <Phone className="w-3.5 h-3.5 text-[#B69A6A]" />
              <span>{siteConfig.phone}</span>
            </a>
            <a
              href={`mailto:${siteConfig.email}`}
              className="hidden sm:flex items-center gap-1.5 hover:text-[#B69A6A] transition-colors"
              aria-label={`Email ${siteConfig.name}`}
            >
              <Mail className="w-3.5 h-3.5 text-[#B69A6A]" />
              <span>{siteConfig.email}</span>
            </a>
            <div className="hidden md:flex items-center gap-1.5 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-[#B69A6A]" />
              <span>{siteConfig.location}</span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-slate-300">
            <span className="hidden lg:inline text-slate-400">
              {copy?.headerTopNote || "Legal Debt Resolution Advisory & Anti-Harassment Support"}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-[#B69A6A]/20 text-[#B69A6A] border border-[#B69A6A]/30">
              {copy?.headerBadge || "PAN-India Support"}
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div
        className={`transition-all duration-200 ${
          scrolled ? "shadow-md bg-white/95 backdrop-blur-md py-2.5" : "py-3.5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 group focus:outline-none"
            aria-label={`${siteConfig.name} Home`}
          >
            <Image
              src={siteConfig.logoUrl || "/images/lsa-logo.webp"}
              alt={siteConfig.name}
              width={224}
              height={56}
              priority
              fetchPriority="high"
              className="h-10 sm:h-12 w-auto object-contain object-left"
            />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-1 xl:space-x-2" aria-label="Main Navigation">
            {navItems.map((item) => {
              if (item.href === "/services") {
                return (
                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => setServicesOpen(true)}
                    onMouseLeave={() => setServicesOpen(false)}
                  >
                    <button
                      type="button"
                      className={`px-3 py-2 text-sm font-medium rounded-md inline-flex items-center gap-1 transition-colors ${
                        pathname.startsWith("/services")
                          ? "text-[#142B3B] font-semibold bg-slate-100"
                          : "text-[#263443] hover:text-[#142B3B] hover:bg-slate-50"
                      }`}
                      aria-expanded={servicesOpen}
                      aria-haspopup="true"
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          servicesOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {servicesOpen && (
                      <div className="absolute left-0 top-full w-80 sm:w-96 bg-white rounded-lg shadow-xl border border-slate-100 py-2 mt-1 z-50">
                        <div className="px-4 py-2 border-b border-slate-100 bg-slate-50">
                          <p className="text-xs font-semibold text-[#142B3B] uppercase tracking-wider">
                            {copy?.headerDropdownTitle || "Our Debt Resolution Services"}
                          </p>
                          <p className="text-[11px] text-[#687482]">
                            {copy?.headerDropdownSubtitle ||
                              "Lawful, structured settlement for unmanageable debt"}
                          </p>
                        </div>
                        <div className="py-1 max-h-[420px] overflow-y-auto">
                          {serviceLinks.map((svc, idx) => {
                            const Icon = ICON_MAP[idx % ICON_MAP.length];
                            const isActive = pathname === svc.href;
                            return (
                              <Link
                                key={svc.href}
                                href={svc.href}
                                onClick={() => setServicesOpen(false)}
                                className={`flex items-center gap-3 px-4 py-2.5 text-xs sm:text-sm transition-colors ${
                                  isActive
                                    ? "bg-amber-50 text-[#142B3B] font-medium"
                                    : "text-[#263443] hover:bg-slate-50 hover:text-[#142B3B]"
                                }`}
                              >
                                <Icon className="w-4 h-4 text-[#B69A6A] flex-shrink-0" />
                                <span className="truncate">{svc.label}</span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? "text-[#142B3B] font-semibold bg-slate-100"
                      : "text-[#263443] hover:text-[#142B3B] hover:bg-slate-50"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Consultation CTA */}
          <div className="hidden lg:flex items-center">
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 bg-[#142B3B] hover:bg-[#0B1B28] text-white px-5 py-2.5 rounded-md text-sm font-medium transition-all shadow-sm hover:shadow group border border-[#142B3B]"
            >
              <span>{copy?.headerCtaLabel || "Free Consultation"}</span>
              <ArrowRight className="w-4 h-4 text-[#B69A6A] group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-2">
            <Link
              href="/contact"
              className="bg-[#142B3B] text-white px-3 py-1.5 rounded text-xs font-medium"
            >
              Consult
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpenPath(mobileMenuOpen ? null : pathname)}
              className="p-2 rounded-md text-slate-700 hover:text-black hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-[92px] z-40 bg-white border-t border-slate-200 overflow-y-auto pb-12">
          <div className="px-4 py-4 space-y-1">
            {navItems.map((item) => {
              if (item.href === "/services") {
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
                      className="w-full flex items-center justify-between px-3 py-2.5 rounded-md text-base font-medium text-[#263443] hover:bg-slate-50"
                    >
                      <span>Debt Resolution Services</span>
                      <ChevronDown
                        className={`w-5 h-5 transition-transform ${
                          mobileServicesOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {mobileServicesOpen && (
                      <div className="pl-4 pr-2 py-2 space-y-1 bg-slate-50 rounded-lg mt-1">
                        {serviceLinks.map((svc) => (
                          <Link
                            key={svc.href}
                            href={svc.href}
                            onClick={() => setMobileOpenPath(null)}
                            className={`block px-3 py-2 text-sm rounded ${
                              pathname === svc.href
                                ? "text-[#142B3B] font-semibold bg-white"
                                : "text-[#263443]"
                            }`}
                          >
                            {svc.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              const isActive =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpenPath(null)}
                  className={`block px-3 py-2.5 rounded-md text-base font-medium ${
                    isActive ? "bg-slate-100 text-[#142B3B] font-semibold" : "text-[#263443]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-4 border-t border-slate-200 mt-4 space-y-3">
              <Link
                href="/contact"
                onClick={() => setMobileOpenPath(null)}
                className="w-full flex items-center justify-center gap-2 bg-[#142B3B] text-white py-3 rounded-md text-sm font-semibold"
              >
                <span>{copy?.headerCtaLabel || "Free Consultation"}</span>
                <ArrowRight className="w-4 h-4 text-[#B69A6A]" />
              </Link>

              <a
                href={`tel:${siteConfig.phoneRaw}`}
                className="w-full flex items-center justify-center gap-2 bg-slate-100 text-[#142B3B] py-2.5 rounded-md text-sm font-medium"
              >
                <Phone className="w-4 h-4 text-[#B69A6A]" />
                <span>Call {siteConfig.phone}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
