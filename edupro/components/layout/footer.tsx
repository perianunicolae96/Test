import * as React from "react";
import Link from "next/link";
import { Sparkles, Mail, MapPin, Phone } from "lucide-react";
import { cn } from "@/lib/utils";

const footerLinks = {
  produs: {
    title: "Produs",
    links: [
      { label: "Rezumate AI", href: "/functii/rezumate" },
      { label: "Generator teste", href: "/functii/teste" },
      { label: "Asistent studiu", href: "/functii/asistent" },
      { label: "Colaborare", href: "/functii/colaborare" },
      { label: "Prețuri", href: "/preturi" },
      { label: "Ce este nou?", href: "/changelog" },
    ],
  },
  resurse: {
    title: "Resurse",
    links: [
      { label: "Blog educațional", href: "/blog" },
      { label: "Rezumate BAC", href: "/rezumate/bac" },
      { label: "Rezumate română", href: "/rezumate/romana" },
      { label: "Rezumate istorie", href: "/rezumate/istorie" },
      { label: "Teste grilă", href: "/teste-grila" },
      { label: "Ghid de studiu", href: "/ghid-studiu" },
      { label: "Centre de documentare", href: "/resurse" },
    ],
  },
  legal: {
    title: "Legal",
    links: [
      { label: "Termeni și condiții", href: "/termeni" },
      { label: "Politica de confidențialitate", href: "/confidentialitate" },
      { label: "Politica cookies", href: "/cookies" },
      { label: "GDPR", href: "/gdpr" },
      { label: "Termeni utilizare AI", href: "/termeni-ai" },
    ],
  },
  contact: {
    title: "Contact",
    links: [
      { label: "Centru de ajutor", href: "/ajutor" },
      { label: "Contactează-ne", href: "/contact" },
      { label: "Parteneriate", href: "/parteneriate" },
      { label: "Presa", href: "/presa" },
      { label: "Cariere", href: "/cariere" },
    ],
  },
};

// Inline SVG social icons to avoid lucide-react version gaps
interface SvgIconProps {
  className?: string;
}

const SocialIcon = {
  Twitter: ({ className }: SvgIconProps) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className ?? "size-4"} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.742l7.737-8.835L1.254 2.25H8.08l4.259 5.631ZM17.082 19.77h1.833L7.084 4.126H5.117Z" />
    </svg>
  ),
  Instagram: ({ className }: SvgIconProps) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className ?? "size-4"} aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  ),
  YouTube: ({ className }: SvgIconProps) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className ?? "size-4"} aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  ),
  LinkedIn: ({ className }: SvgIconProps) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className ?? "size-4"} aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  ),
  GitHub: ({ className }: SvgIconProps) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className ?? "size-4"} aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  ),
};

const socialLinks = [
  { Icon: SocialIcon.Twitter, label: "Twitter / X", href: "https://twitter.com/edupro_ro" },
  { Icon: SocialIcon.Instagram, label: "Instagram", href: "https://instagram.com/edupro_ro" },
  { Icon: SocialIcon.YouTube, label: "YouTube", href: "https://youtube.com/@edupro_ro" },
  { Icon: SocialIcon.LinkedIn, label: "LinkedIn", href: "https://linkedin.com/company/edupro-ro" },
  { Icon: SocialIcon.GitHub, label: "GitHub", href: "https://github.com/edupro-ro" },
];

const seoTopics = [
  { label: "Rezumat Bacalaureat", href: "/rezumate/bac" },
  { label: "Rezumat Luceafărul", href: "/rezumate/luceafarul" },
  { label: "Rezumat Moromeții", href: "/rezumate/morometii" },
  { label: "Rezumat Ion Creangă", href: "/rezumate/amintiri-din-copilarie" },
  { label: "Rezumat Baltagul", href: "/rezumate/baltagul" },
  { label: "Rezumat Enigma Otiliei", href: "/rezumate/enigma-otiliei" },
  { label: "Teste istorie BAC", href: "/teste/istorie-bac" },
  { label: "Teste română BAC", href: "/teste/romana-bac" },
  { label: "Teste matematică", href: "/teste/matematica" },
  { label: "Teste biologie", href: "/teste/biologie" },
  { label: "Teste chimie", href: "/teste/chimie" },
  { label: "Teste fizică", href: "/teste/fizica" },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="bg-slate-950 text-slate-300"
      role="contentinfo"
      aria-label="Subsol pagină"
    >
      {/* Main footer content */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-6">
          {/* Brand column */}
          <div className="lg:col-span-2">
            {/* Logo */}
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 mb-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
              aria-label="EduPro - Pagina principală"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 shadow-lg shadow-blue-700/30">
                <Sparkles className="size-4 text-white" />
              </span>
              <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
                EduPro
              </span>
            </Link>

            <p className="text-sm text-slate-400 leading-relaxed max-w-xs mb-6">
              Înveți mai rapid cu AI, în limba română.
              <br />
              Platforma de studiu inteligentă pentru elevi și studenți din România.
            </p>

            {/* Contact info */}
            <ul className="space-y-2 text-xs text-slate-500 mb-6">
              <li className="flex items-center gap-2">
                <Mail className="size-3.5 shrink-0 text-slate-600" aria-hidden="true" />
                <a
                  href="mailto:contact@edupro.ro"
                  className="hover:text-slate-300 transition-colors"
                >
                  contact@edupro.ro
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="size-3.5 shrink-0 text-slate-600" aria-hidden="true" />
                <a
                  href="tel:+40700000000"
                  className="hover:text-slate-300 transition-colors"
                >
                  +40 700 000 000
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="size-3.5 shrink-0 text-slate-600" aria-hidden="true" />
                <span>București, România</span>
              </li>
            </ul>

            {/* Social links */}
            <div className="flex items-center gap-2">
              {socialLinks.map(({ Icon, label, href }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-lg",
                    "text-slate-500 hover:text-slate-300",
                    "hover:bg-slate-800 transition-all duration-150",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  )}
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.values(footerLinks).map((section) => (
            <div key={section.title} className="lg:col-span-1">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">
                {section.title}
              </h3>
              <ul className="space-y-2.5">
                {section.links.map(({ label, href }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="text-sm text-slate-500 hover:text-slate-200 transition-colors duration-150"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* SEO rich links */}
        <div className="mt-12 pt-8 border-t border-slate-800/70">
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">
            Subiecte populare
          </h3>
          <div className="flex flex-wrap gap-2">
            {seoTopics.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "px-3 py-1 rounded-full text-xs",
                  "bg-slate-900 border border-slate-800 text-slate-500",
                  "hover:border-slate-700 hover:text-slate-300 hover:bg-slate-800",
                  "transition-all duration-150"
                )}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-6 border-t border-slate-800/70 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-600 text-center sm:text-left">
            &copy; {currentYear} EduPro SRL. Toate drepturile rezervate.
            <br className="sm:hidden" />
            <span className="hidden sm:inline"> · </span>
            Înregistrat în România · CUI 12345678
          </p>

          <div className="flex items-center gap-4 text-xs text-slate-600">
            <Link href="/termeni" className="hover:text-slate-400 transition-colors">
              Termeni
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/confidentialitate" className="hover:text-slate-400 transition-colors">
              Confidențialitate
            </Link>
            <span aria-hidden="true">·</span>
            <Link href="/cookies" className="hover:text-slate-400 transition-colors">
              Cookies
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
