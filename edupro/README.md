# EduPro - Platforma AI pentru Elevi Români

> "Înveți mai rapid cu AI, în limba română."

EduPro este o platformă SaaS de tip AI-first, construită special pentru elevii și studenții din România. Generează rezumate, flashcards, quiz-uri, examene model BAC și are un tutor AI în română.

---

## Stack Tehnologic

| Layer | Tehnologie |
|-------|-----------|
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | TailwindCSS 4, Framer Motion |
| Backend | Next.js Server Actions & Route Handlers |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (Email + Google OAuth) |
| AI | OpenAI GPT-4o-mini |
| Payments | Stripe |
| Deploy | Vercel |

---

## Structura Proiectului

```
edupro/
├── app/
│   ├── (auth)/                    # Auth pages (login, register, reset)
│   │   ├── autentificare/
│   │   ├── inregistrare/
│   │   ├── resetare-parola/
│   │   └── callback/
│   ├── (dashboard)/               # Protected dashboard
│   │   └── dashboard/
│   │       ├── page.tsx           # Main dashboard
│   │       ├── rezumate/          # AI Summaries
│   │       ├── flashcards/        # Flashcard decks
│   │       ├── quiz/              # Quiz generator
│   │       ├── examene/           # Mock exams (BAC)
│   │       ├── tutor/             # AI Tutor chat
│   │       ├── progres/           # Progress tracking
│   │       └── setari/            # Account settings
│   ├── (admin)/                   # Admin panel (admin only)
│   │   └── admin/
│   ├── api/
│   │   ├── ai/                    # AI generation endpoints
│   │   │   ├── summary/
│   │   │   ├── flashcards/
│   │   │   ├── quiz/
│   │   │   ├── exam/
│   │   │   └── tutor/
│   │   ├── stripe/                # Stripe webhooks & checkout
│   │   │   ├── checkout/
│   │   │   ├── portal/
│   │   │   └── webhook/
│   │   ├── user/                  # User profile & stats
│   │   └── admin/                 # Admin API routes
│   ├── invatare/                  # SEO programmatic pages
│   │   └── [slug]/
│   ├── preturi/                   # Pricing page
│   ├── despre/                    # About page
│   ├── layout.tsx                 # Root layout (SEO, fonts)
│   ├── page.tsx                   # Landing page
│   ├── sitemap.ts                 # Dynamic sitemap
│   └── robots.ts                  # robots.txt
├── components/
│   ├── ui/                        # Reusable UI components
│   ├── landing/                   # Landing page sections
│   ├── dashboard/                 # Dashboard components
│   ├── admin/                     # Admin panel components
│   └── layout/                    # Navbar, Footer, Providers
├── lib/
│   ├── supabase/                  # Supabase clients
│   ├── openai.ts                  # OpenAI integration
│   ├── stripe.ts                  # Stripe integration
│   ├── utils.ts                   # Utility functions
│   ├── validations.ts             # Zod schemas
│   └── constants.ts               # App constants
├── types/
│   └── index.ts                   # TypeScript types
└── supabase/
    └── schema.sql                 # Complete DB schema
```

---

## Setup Local

### 1. Clonează repository-ul

```bash
git clone https://github.com/your-org/edupro.git
cd edupro
npm install
```

### 2. Configurează variabilele de mediu

```bash
cp .env.local.example .env.local
```

Completează toate valorile din `.env.local`.

### 3. Configurează Supabase

1. Creează un proiect nou pe [supabase.com](https://supabase.com)
2. Rulează schema din `supabase/schema.sql` în SQL Editor
3. Activează Google OAuth în Authentication > Providers
4. Setează redirect URL: `https://edupro.ro/callback` (sau `http://localhost:3000/callback` local)

### 4. Configurează Stripe

1. Creează produse și prețuri în Stripe Dashboard:
   - EduPro Premium Monthly: €9.99/lună
   - EduPro Premium Yearly: €7.99/lună (facturat anual)
   - EduPro Pro Monthly: €14.99/lună
   - EduPro Pro Yearly: €11.99/lună (facturat anual)
2. Copiază Price IDs în `.env.local`
3. Configurează webhook:
   ```
   Endpoint: https://edupro.ro/api/stripe/webhook
   Events: checkout.session.completed, customer.subscription.updated,
           customer.subscription.deleted, invoice.payment_failed
   ```

### 5. Configurează OpenAI

1. Creează un API key pe [platform.openai.com](https://platform.openai.com)
2. Adaugă în `.env.local`

### 6. Rulează local

```bash
npm run dev
```

Accesează [http://localhost:3000](http://localhost:3000)

---

## Deploy pe Vercel

### 1. Push pe GitHub

```bash
git add .
git commit -m "feat: initial EduPro platform"
git push origin main
```

### 2. Conectează la Vercel

1. Mergi pe [vercel.com/new](https://vercel.com/new)
2. Importă repository-ul
3. Adaugă toate variabilele de mediu din `.env.local`
4. Deploy!

### 3. Configurează domeniul

1. Adaugă `edupro.ro` în Vercel Dashboard > Domains
2. Configurează DNS-ul la registrar

---

## Funcționalități Principale

### AI Summary Generator
- Upload PDF/DOCX sau lipire text
- Generează: rezumat, idei cheie, concepte, note de examen
- Export PDF

### AI Flashcards
- Generare automată din orice text
- Sistem de repetiție spațiată (SM-2 algorithm)
- Mod studiu interactiv cu flip cards

### AI Quiz Generator
- Multiple choice, Adevărat/Fals, Completare
- Niveluri de dificultate
- Rezultate și explicații

### AI Mock Exams (BAC)
- Examene în stil BAC pentru toate materiile
- Cronometru integrat
- Feedback detaliat

### AI Tutor Chat
- Tutor specializat pentru programa românească
- Explică concepte simplu ("Explică-mi ca la 15 ani")
- Context materie

### Gamification
- XP points și nivele
- Streak zilnic
- Badge-uri și realizări
- Clasament

### SEO Programmatic Pages
- Mii de pagini SEO generate automat
- Rezumate opere literare
- Formule BAC
- Grile admitere

---

## Planuri și Prețuri

| Funcție | Gratuit | Premium €9.99/lună | Pro €14.99/lună |
|---------|---------|---------------------|-----------------|
| Generări AI/lună | 10 | Nelimitat | Nelimitat |
| Documente | 3 | Nelimitat | Nelimitat |
| Rezumate | ✓ (bază) | ✓ (avansat) | ✓ (avansat) |
| Flashcards | ✗ | ✓ | ✓ |
| Quiz-uri | ✓ (simplu) | ✓ (avansat) | ✓ (avansat) |
| Tutor AI | ✗ | ✓ | ✓ |
| Examene BAC | ✗ | ✗ | ✓ |
| Audio Generation | ✗ | ✗ | ✓ |

---

## Securitate

- Rate limiting pe toate rutele AI
- Validare input cu Zod pe client și server
- Row Level Security în Supabase
- HTTPS enforced
- Security headers configurate
- Protecție XSS și CSRF
- Stripe webhook signature verification

---

## SEO

- Server-Side Rendering complet
- Static Generation pentru pagini SEO
- Sitemap.xml dinamic
- Robots.txt configurat
- Schema markup (Article, FAQ, BreadcrumbList, Organization)
- Open Graph și Twitter Cards
- Core Web Vitals optimizate
- Imagini optimizate cu next/image

---

## Licență

Proprietar - EduPro SRL. Toate drepturile rezervate.
