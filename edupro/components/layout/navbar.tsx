"use client";

import * as React from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sun,
  Moon,
  Monitor,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  BookOpen,
  Zap,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const navLinks = [
  {
    label: "Funcții",
    href: "/functii",
    submenu: [
      { label: "Rezumate AI", href: "/functii/rezumate", icon: BookOpen, desc: "Rezumate inteligente din orice text" },
      { label: "Generare teste", href: "/functii/teste", icon: Zap, desc: "Teste personalizate cu AI" },
      { label: "Asistent studiu", href: "/functii/asistent", icon: Sparkles, desc: "Mentor AI pentru orice materie" },
      { label: "Colaborare", href: "/functii/colaborare", icon: Users, desc: "Studiați împreună cu colegii" },
    ],
  },
  { label: "Prețuri", href: "/preturi" },
  { label: "Blog", href: "/blog" },
  { label: "Despre", href: "/despre" },
];

function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className="size-9 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
    );
  }

  const cycleTheme = () => {
    if (resolvedTheme === "light") setTheme("dark");
    else if (resolvedTheme === "dark") setTheme("system");
    else setTheme("light");
  };

  const icon =
    theme === "system" ? (
      <Monitor className="size-4" />
    ) : resolvedTheme === "dark" ? (
      <Moon className="size-4" />
    ) : (
      <Sun className="size-4" />
    );

  const label =
    theme === "system" ? "Temă sistem" : resolvedTheme === "dark" ? "Temă închisă" : "Temă deschisă";

  return (
    <button
      onClick={cycleTheme}
      aria-label={label}
      title={label}
      className={cn(
        "size-9 flex items-center justify-center rounded-xl",
        "text-slate-500 dark:text-slate-400",
        "hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200",
        "transition-all duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      )}
    >
      {icon}
    </button>
  );
}

interface NavDropdownProps {
  link: (typeof navLinks)[0];
}

function NavDropdown({ link }: NavDropdownProps) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!link.submenu) {
    return (
      <Link
        href={link.href}
        className={cn(
          "px-3 py-2 rounded-lg text-sm font-medium",
          "text-slate-600 dark:text-slate-300",
          "hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800",
          "transition-all duration-150"
        )}
      >
        {link.label}
      </Link>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={cn(
          "flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium",
          "text-slate-600 dark:text-slate-300",
          "hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800",
          "transition-all duration-150",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
          open && "text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800"
        )}
      >
        {link.label}
        <ChevronDown
          className={cn(
            "size-3.5 transition-transform duration-200",
            open && "rotate-180"
          )}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className={cn(
              "absolute top-full left-0 mt-2 w-72 z-50",
              "bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl",
              "border border-slate-200/80 dark:border-slate-700/80",
              "rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-slate-900/70",
              "p-2 overflow-hidden"
            )}
          >
            {link.submenu.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-start gap-3 px-3 py-2.5 rounded-xl",
                  "text-slate-700 dark:text-slate-200",
                  "hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-700 dark:hover:text-blue-300",
                  "transition-colors duration-150 group"
                )}
              >
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 group-hover:bg-blue-200 dark:group-hover:bg-blue-900/80 transition-colors">
                  <item.icon className="size-3.5" />
                </span>
                <span className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-sm font-semibold leading-none">{item.label}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                    {item.desc}
                  </span>
                </span>
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Navbar() {
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [isVisible, setIsVisible] = React.useState(true);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const lastScrollY = React.useRef(0);

  React.useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      const diff = currentY - lastScrollY.current;

      setIsScrolled(currentY > 10);

      // Hide on scroll down, show on scroll up
      if (Math.abs(diff) > 5) {
        setIsVisible(diff < 0 || currentY < 60);
      }

      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on resize
  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Prevent body scroll when mobile menu open
  React.useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  return (
    <>
      <motion.header
        initial={false}
        animate={{ y: isVisible ? 0 : -100 }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className={cn(
          "fixed top-0 inset-x-0 z-40",
          "transition-all duration-300",
          isScrolled
            ? "bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-slate-200/70 dark:border-slate-800/70 shadow-sm shadow-slate-200/30 dark:shadow-slate-900/30"
            : "bg-transparent"
        )}
      >
        <nav
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
          aria-label="Navigare principală"
        >
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
              aria-label="EduPro - Pagina principală"
            >
              <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 shadow-md shadow-blue-500/30">
                <Sparkles className="size-4 text-white" />
              </span>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
                EduPro
              </span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <NavDropdown key={link.href} link={link} />
              ))}
            </div>

            {/* Desktop right actions */}
            <div className="hidden md:flex items-center gap-2">
              <ThemeToggle />
              <Button variant="ghost" size="sm" asChild>
                <Link href="/autentificare">Intră în cont</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/inregistrare">
                  <Sparkles className="size-3.5" />
                  Începe gratuit
                </Link>
              </Button>
            </div>

            {/* Mobile controls */}
            <div className="flex items-center gap-2 md:hidden">
              <ThemeToggle />
              <button
                onClick={() => setMobileOpen((o) => !o)}
                aria-label={mobileOpen ? "Închide meniu" : "Deschide meniu"}
                aria-expanded={mobileOpen}
                aria-controls="mobile-menu"
                className={cn(
                  "size-9 flex items-center justify-center rounded-xl",
                  "text-slate-600 dark:text-slate-400",
                  "hover:bg-slate-100 dark:hover:bg-slate-800",
                  "transition-colors duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                )}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={mobileOpen ? "close" : "open"}
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>
          </div>
        </nav>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />

            {/* Drawer */}
            <motion.div
              id="mobile-menu"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className={cn(
                "fixed top-0 right-0 bottom-0 z-40 w-80 max-w-[90vw] md:hidden",
                "bg-white dark:bg-slate-950",
                "border-l border-slate-200 dark:border-slate-800",
                "flex flex-col overflow-y-auto"
              )}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2"
                >
                  <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600">
                    <Sparkles className="size-3.5 text-white" />
                  </span>
                  <span className="text-lg font-extrabold bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
                    EduPro
                  </span>
                </Link>
                <button
                  onClick={() => setMobileOpen(false)}
                  aria-label="Închide meniu"
                  className="size-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* Nav links */}
              <div className="flex-1 px-4 py-4 space-y-1">
                {navLinks.map((link) => (
                  <div key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold",
                        "text-slate-700 dark:text-slate-200",
                        "hover:bg-blue-50 dark:hover:bg-blue-950/30 hover:text-blue-700 dark:hover:text-blue-300",
                        "transition-colors duration-150"
                      )}
                    >
                      {link.label}
                    </Link>

                    {link.submenu && (
                      <div className="ml-4 mt-1 space-y-0.5">
                        {link.submenu.map((sub) => (
                          <Link
                            key={sub.href}
                            href={sub.href}
                            onClick={() => setMobileOpen(false)}
                            className={cn(
                              "flex items-center gap-2 px-3 py-2 rounded-lg text-sm",
                              "text-slate-500 dark:text-slate-400",
                              "hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800",
                              "transition-colors duration-150"
                            )}
                          >
                            <sub.icon className="size-3.5 shrink-0 text-blue-500" />
                            {sub.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Bottom CTA */}
              <div className="px-4 pb-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/autentificare" onClick={() => setMobileOpen(false)}>
                    Intră în cont
                  </Link>
                </Button>
                <Button className="w-full" asChild>
                  <Link href="/inregistrare" onClick={() => setMobileOpen(false)}>
                    <Sparkles className="size-4" />
                    Începe gratuit
                  </Link>
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
