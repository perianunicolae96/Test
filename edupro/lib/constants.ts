// =============================================================================
// App Identity
// =============================================================================

export const APP_NAME = 'EduPro'
export const APP_DESCRIPTION =
  'Platforma AI pentru elevi și studenți din România — rezumate, flashcard-uri, teste și simulări de examen generate cu inteligență artificială.'
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://edupro.ro'
export const APP_SUPPORT_EMAIL = 'suport@edupro.ro'
export const APP_LOCALE = 'ro-RO'

// =============================================================================
// Romanian School Subjects
// =============================================================================

export interface Subject {
  id: string
  name: string
  category: 'reale' | 'uman' | 'tehnic' | 'universal'
  hasBac: boolean
}

export const SUBJECTS: Subject[] = [
  // Core / universal
  { id: 'matematica', name: 'Matematică', category: 'reale', hasBac: true },
  { id: 'informatica', name: 'Informatică', category: 'reale', hasBac: true },
  { id: 'fizica', name: 'Fizică', category: 'reale', hasBac: true },
  { id: 'chimie', name: 'Chimie', category: 'reale', hasBac: true },
  { id: 'biologie', name: 'Biologie', category: 'reale', hasBac: true },
  { id: 'romana', name: 'Limba și Literatura Română', category: 'universal', hasBac: true },
  { id: 'engleza', name: 'Limba Engleză', category: 'universal', hasBac: true },
  { id: 'franceza', name: 'Limba Franceză', category: 'universal', hasBac: true },
  { id: 'germana', name: 'Limba Germană', category: 'universal', hasBac: true },
  { id: 'spaniola', name: 'Limba Spaniolă', category: 'universal', hasBac: false },
  { id: 'italiana', name: 'Limba Italiană', category: 'universal', hasBac: false },
  { id: 'istorie', name: 'Istorie', category: 'uman', hasBac: true },
  { id: 'geografie', name: 'Geografie', category: 'uman', hasBac: true },
  { id: 'filosofie', name: 'Filosofie', category: 'uman', hasBac: true },
  { id: 'psihologie', name: 'Psihologie', category: 'uman', hasBac: true },
  { id: 'sociologie', name: 'Sociologie', category: 'uman', hasBac: true },
  { id: 'economie', name: 'Economie', category: 'uman', hasBac: true },
  { id: 'logica', name: 'Logică și Argumentare', category: 'uman', hasBac: true },
  { id: 'educatie-civica', name: 'Educație Civică', category: 'universal', hasBac: false },
  { id: 'religie', name: 'Religie', category: 'universal', hasBac: false },
  { id: 'muzica', name: 'Educație Muzicală', category: 'universal', hasBac: false },
  { id: 'arte-plastice', name: 'Arte Plastice', category: 'universal', hasBac: false },
  { id: 'educatie-fizica', name: 'Educație Fizică', category: 'universal', hasBac: false },
  { id: 'anatomie', name: 'Anatomie', category: 'reale', hasBac: false },
  { id: 'drept', name: 'Drept', category: 'uman', hasBac: false },
  { id: 'contabilitate', name: 'Contabilitate', category: 'tehnic', hasBac: false },
  { id: 'marketing', name: 'Marketing', category: 'tehnic', hasBac: false },
  { id: 'electronica', name: 'Electronică', category: 'tehnic', hasBac: false },
  { id: 'electrotehnica', name: 'Electrotehnică', category: 'tehnic', hasBac: false },
  { id: 'mecanica', name: 'Mecanică', category: 'tehnic', hasBac: false },
]

export const SUBJECT_NAMES: string[] = SUBJECTS.map((s) => s.name)

// =============================================================================
// BAC (Bacalaureat) Subjects
// =============================================================================

export const BAC_SUBJECTS = SUBJECTS.filter((s) => s.hasBac).map((s) => s.name)

export const BAC_MANDATORY_SUBJECTS = [
  'Limba și Literatura Română',
  'Matematică',
]

export const BAC_PROFILES = {
  matematica_informatica: {
    label: 'Matematică-Informatică',
    subjects: ['Matematică', 'Informatică', 'Fizică'],
  },
  stiinte_ale_naturii: {
    label: 'Științe ale Naturii',
    subjects: ['Biologie', 'Chimie', 'Fizică'],
  },
  filologie: {
    label: 'Filologie',
    subjects: ['Limba și Literatura Română', 'Filosofie', 'Psihologie'],
  },
  stiinte_sociale: {
    label: 'Științe Sociale',
    subjects: ['Istorie', 'Geografie', 'Sociologie', 'Economie'],
  },
  arte: {
    label: 'Arte',
    subjects: ['Arte Plastice', 'Educație Muzicală'],
  },
  teologie: {
    label: 'Teologie',
    subjects: ['Religie', 'Filosofie'],
  },
  educatie_fizica: {
    label: 'Educație Fizică și Sport',
    subjects: ['Educație Fizică'],
  },
  tehnic: {
    label: 'Tehnic',
    subjects: ['Matematică', 'Fizică', 'Electronică', 'Electrotehnică'],
  },
}

// =============================================================================
// Difficulty Levels
// =============================================================================

export interface DifficultyOption {
  id: string
  label: string
  description: string
}

export const DIFFICULTY_LEVELS: DifficultyOption[] = [
  {
    id: 'incepator',
    label: 'Începător',
    description: 'Concepte de bază, explicații simple',
  },
  {
    id: 'intermediar',
    label: 'Intermediar',
    description: 'Nivel mediu, similar cu examenele școlare',
  },
  {
    id: 'avansat',
    label: 'Avansat',
    description: 'Nivel ridicat, pregătire pentru olimpiade și admitere',
  },
]

// =============================================================================
// Grades (school years)
// =============================================================================

export const SCHOOL_GRADES = [
  'Clasa I',
  'Clasa a II-a',
  'Clasa a III-a',
  'Clasa a IV-a',
  'Clasa a V-a',
  'Clasa a VI-a',
  'Clasa a VII-a',
  'Clasa a VIII-a',
  'Clasa a IX-a',
  'Clasa a X-a',
  'Clasa a XI-a',
  'Clasa a XII-a',
  'Studenți (Anul I)',
  'Studenți (Anul II)',
  'Studenți (Anul III)',
  'Studenți (Masterat)',
]

// =============================================================================
// Free Tier Limits
// =============================================================================

export const FREE_TIER_LIMITS = {
  summariesPerMonth: 5,
  flashcardsPerMonth: 20,
  flashcardDecksPerMonth: 2,
  quizzesPerMonth: 3,
  mockExamsPerMonth: 1,
  chatMessagesPerDay: 10,
  maxTextLengthChars: 5000,
  maxDocumentsStored: 10,
  storageGB: 0.5,
  exportPDF: false,
  prioritySupport: false,
} as const

// =============================================================================
// Premium Tier Limits
// =============================================================================

export const PREMIUM_TIER_LIMITS = {
  summariesPerMonth: -1, // unlimited
  flashcardsPerMonth: -1,
  flashcardDecksPerMonth: -1,
  quizzesPerMonth: 30,
  mockExamsPerMonth: 10,
  chatMessagesPerDay: 100,
  maxTextLengthChars: 50000,
  maxDocumentsStored: -1,
  storageGB: 5,
  exportPDF: true,
  prioritySupport: true,
} as const

// =============================================================================
// Pro Tier Limits
// =============================================================================

export const PRO_TIER_LIMITS = {
  summariesPerMonth: -1,
  flashcardsPerMonth: -1,
  flashcardDecksPerMonth: -1,
  quizzesPerMonth: -1,
  mockExamsPerMonth: -1,
  chatMessagesPerDay: -1,
  maxTextLengthChars: 100000,
  maxDocumentsStored: -1,
  storageGB: 20,
  exportPDF: true,
  prioritySupport: true,
} as const

// =============================================================================
// Navigation & Routes
// =============================================================================

export const ROUTES = {
  home: '/',
  login: '/auth/login',
  register: '/auth/register',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  dashboard: '/dashboard',
  documents: '/dashboard/documente',
  summaries: '/dashboard/rezumate',
  flashcards: '/dashboard/flashcards',
  quizzes: '/dashboard/teste',
  mockExams: '/dashboard/simulari',
  tutor: '/dashboard/tutor',
  progress: '/dashboard/progres',
  settings: '/dashboard/setari',
  pricing: '/pricing',
  contact: '/contact',
  about: '/despre',
  blog: '/blog',
  admin: '/admin',
  adminUsers: '/admin/utilizatori',
  adminStats: '/admin/statistici',
  adminContent: '/admin/continut',
} as const

// =============================================================================
// AI Model Config
// =============================================================================

export const AI_MODELS = {
  default: 'gpt-4o-mini',
  advanced: 'gpt-4o',
} as const

// =============================================================================
// Pagination
// =============================================================================

export const DEFAULT_PAGE_SIZE = 20
export const MAX_PAGE_SIZE = 100

// =============================================================================
// File Upload
// =============================================================================

export const ACCEPTED_FILE_TYPES = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  txt: 'text/plain',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
} as const

export const MAX_FILE_SIZE_MB = 10
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024

// =============================================================================
// Toast / Notification messages (Romanian)
// =============================================================================

export const MESSAGES = {
  auth: {
    loginSuccess: 'Bine ai revenit! Ai fost autentificat cu succes.',
    loginError: 'Email sau parolă incorecte. Te rugăm să încerci din nou.',
    registerSuccess: 'Contul tău a fost creat! Verifică emailul pentru confirmare.',
    registerError: 'Nu s-a putut crea contul. Te rugăm să încerci din nou.',
    logoutSuccess: 'Ai fost deconectat cu succes.',
    unauthorized: 'Trebuie să fii autentificat pentru a accesa această pagină.',
  },
  generation: {
    summarySuccess: 'Rezumatul a fost generat cu succes!',
    summaryError: 'Nu s-a putut genera rezumatul. Te rugăm să încerci din nou.',
    flashcardsSuccess: 'Flashcard-urile au fost generate cu succes!',
    flashcardsError: 'Nu s-au putut genera flashcard-urile. Te rugăm să încerci din nou.',
    quizSuccess: 'Testul a fost generat cu succes!',
    quizError: 'Nu s-a putut genera testul. Te rugăm să încerci din nou.',
    examSuccess: 'Simularea a fost generată cu succes!',
    examError: 'Nu s-a putut genera simularea. Te rugăm să încerci din nou.',
  },
  limits: {
    freeLimitReached:
      'Ai atins limita planului gratuit. Fă upgrade la Premium pentru acces nelimitat.',
    premiumLimitReached:
      'Ai atins limita lunară. Fă upgrade la Pro pentru acces nelimitat.',
  },
  generic: {
    saveSuccess: 'Modificările au fost salvate cu succes.',
    saveError: 'Nu s-au putut salva modificările. Te rugăm să încerci din nou.',
    deleteSuccess: 'Elementul a fost șters cu succes.',
    deleteError: 'Nu s-a putut șterge elementul. Te rugăm să încerci din nou.',
    copySuccess: 'Copiat în clipboard!',
    networkError: 'Eroare de rețea. Verifică conexiunea și încearcă din nou.',
  },
} as const
