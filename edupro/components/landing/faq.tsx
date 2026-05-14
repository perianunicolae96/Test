"use client";

import { motion, useInView, AnimatePresence } from "framer-motion";
import { useRef, useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";

const faqs = [
  {
    q: "Ce este EduPro și cum mă ajută la școală?",
    a: "EduPro este platforma AI de studiu #1 pentru elevi și studenți români. Folosind inteligența artificială antrenată pe programa școlară din România, EduPro generează rezumate clare, flashcards cu spaced repetition, quiz-uri personalizate și simulări de examene BAC — totul în limba română. Economisești până la 60% din timpul de pregătire.",
  },
  {
    q: "Cum generez un rezumat sau quiz cu AI?",
    a: "Simplu: încarcă un fișier PDF, Word sau lipește textul direct în platformă. EduPro analizează conținutul în câteva secunde și generează automat rezumatul structurat, flashcards și quiz. Poți personaliza nivelul de dificultate, lungimea și focusul pe anumite concepte. Fără cunoștințe tehnice necesare.",
  },
  {
    q: "Este EduPro util pentru pregătirea Bacalaureatului 2026?",
    a: "Absolut! EduPro a fost construit special pentru programa română și BAC 2026. Avem conținut optimizat pentru toate materiile: Română, Matematică, Biologie, Fizică, Chimie, Istorie, Geografie și altele. Planul Pro include simulări complete de BAC cu bareme oficiale și analiză detaliată a performanței.",
  },
  {
    q: "Cât costă EduPro? Există plan gratuit?",
    a: "Da! EduPro are un plan complet gratuit cu 10 generări AI pe lună și 3 documente. Planul Premium (€9.99/lună) oferă generări nelimitate, tutor AI și flashcards avansate. Planul Pro Student (€14.99/lună) adaugă simulări BAC, generare audio și analiză avansată. La plata anuală economisești 20%.",
  },
  {
    q: "Datele mele sunt în siguranță pe EduPro?",
    a: "Securitatea datelor este prioritatea noastră. Folosim criptare SSL 256-bit pentru toate datele în transit, servere certificare ISO 27001 în Frankfurt (Germania), suntem complet conformi cu GDPR și regulamentele europene. Nu vindem datele tale și nu le folosim pentru antrenarea altor modele fără consimțământ explicit.",
  },
  {
    q: "Funcționează EduPro pe telefon?",
    a: "Da, EduPro este optimizat pentru toate dispozitivele — telefon, tabletă și calculator. Interfața responsive se adaptează perfect la orice ecran. Studiezi acasă pe laptop și continui pe telefon în autobuz, sincronizarea este automată și instantanee.",
  },
  {
    q: "Pot folosi EduPro pentru facultate, nu doar liceu?",
    a: "Absolut! Deși suntem specializați pe programa de liceu și BAC, EduPro funcționează excelent pentru orice materie universitară. Tutorul AI înțelege concepte avansate din drept, medicină, inginerie, economie și multe altele. Mulți studenți de la universități din România folosesc zilnic platforma.",
  },
  {
    q: "Cum funcționează sistemul de repetiție spațiată (Spaced Repetition)?",
    a: "Sistemul SRS (Spaced Repetition System) al EduPro programează recapitularea flashcardurilor exact când ești pe punctul de a uita informația — bazat pe algoritmi dovedit științific (similar cu Anki). Flashcardurile pe care le știi bine apar mai rar, cele dificile apar mai des. Rezultat: memorie pe termen lung cu efort minim.",
  },
];

function FAQItem({ faq, index }: { faq: (typeof faqs)[0]; index: number }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.45, delay: (index % 4) * 0.07, ease: [0.22, 1, 0.36, 1] }}
    >
      <div
        className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
          open
            ? "border-blue-200 dark:border-blue-800/60 shadow-md shadow-blue-500/5 bg-blue-50/50 dark:bg-blue-950/20"
            : "border-slate-200/80 dark:border-slate-700/50 bg-white dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-600"
        }`}
      >
        <button
          onClick={() => setOpen((o) => !o)}
          className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left"
          aria-expanded={open}
        >
          <span className="font-semibold text-slate-900 dark:text-slate-100 text-sm sm:text-base leading-snug">
            {faq.q}
          </span>
          <span
            className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 ${
              open
                ? "bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-md shadow-blue-500/20"
                : "bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
            }`}
          >
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
            />
          </span>
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="px-6 pb-5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {faq.a}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function FAQ() {
  const headerRef = useRef<HTMLDivElement>(null);
  const headerInView = useInView(headerRef, { once: true, margin: "-80px" });

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };

  return (
    <section
      id="faq"
      className="py-20 lg:py-28 bg-slate-50 dark:bg-slate-950/60 relative overflow-hidden"
    >
      {/* FAQ JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -bottom-40 right-0 w-96 h-96 bg-violet-600/5 dark:bg-violet-600/8 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 24 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 space-y-4"
        >
          <div className="flex items-center justify-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
            <HelpCircle className="w-4 h-4" />
            <span>Întrebări frecvente</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white leading-tight">
            Ai întrebări?{" "}
            <span className="text-gradient">Avem răspunsuri.</span>
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-lg max-w-xl mx-auto">
            Totul ce trebuie să știi despre EduPro, de la funcționalități la
            prețuri și securitate.
          </p>
        </motion.div>

        {/* FAQ list */}
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <FAQItem key={i} faq={faq} index={i} />
          ))}
        </div>

        {/* Contact prompt */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5 }}
          className="mt-10 text-center p-6 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/50"
        >
          <p className="text-slate-600 dark:text-slate-400 text-sm">
            Nu ai găsit răspunsul?{" "}
            <a
              href="/contact"
              className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Contactează-ne
            </a>{" "}
            sau accesează{" "}
            <a
              href="/ajutor"
              className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Centrul de ajutor
            </a>
            . Răspundem în mai puțin de 24 de ore.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
