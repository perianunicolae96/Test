// =============================================================================
// User & Auth
// =============================================================================

export interface User {
  id: string
  email: string
  createdAt: string
  updatedAt: string
  emailVerified: boolean
}

export interface UserProfile {
  id: string
  userId: string
  name: string
  avatarUrl?: string
  bio?: string
  school?: string
  grade?: string // e.g. "clasa a 12-a"
  city?: string
  county?: string
  subjects: string[]
  role: 'student' | 'teacher' | 'admin'
  createdAt: string
  updatedAt: string
}

export interface UserSubscription {
  id: string
  userId: string
  stripeCustomerId?: string
  stripeSubscriptionId?: string
  stripePriceId?: string
  planType: PlanType
  status: SubscriptionStatus
  currentPeriodStart?: string
  currentPeriodEnd?: string
  cancelAtPeriodEnd: boolean
  createdAt: string
  updatedAt: string
}

// =============================================================================
// Content
// =============================================================================

export interface Document {
  id: string
  userId: string
  title: string
  content: string
  subject?: string
  grade?: string
  fileUrl?: string
  fileType?: 'pdf' | 'docx' | 'txt' | 'image'
  wordCount: number
  characterCount: number
  language: string
  tags: string[]
  isPublic: boolean
  slug: string
  createdAt: string
  updatedAt: string
}

export interface Summary {
  id: string
  userId: string
  documentId?: string
  title: string
  originalText: string
  summary: string
  keyIdeas: string[]
  concepts: string[]
  examNotes: string
  subject?: string
  language: string
  isFavorite: boolean
  createdAt: string
  updatedAt: string
}

export interface Flashcard {
  id: string
  deckId: string
  front: string
  back: string
  imageUrl?: string
  difficulty: DifficultyLevel
  nextReviewAt?: string
  reviewCount: number
  correctCount: number
  incorrectCount: number
  order: number
  createdAt: string
  updatedAt: string
}

export interface FlashcardDeck {
  id: string
  userId: string
  documentId?: string
  title: string
  description?: string
  subject?: string
  grade?: string
  flashcards: Flashcard[]
  totalCards: number
  masteredCards: number
  isPublic: boolean
  slug: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

export interface QuizQuestion {
  id: string
  quizId: string
  question: string
  type: 'multiple_choice' | 'true_false' | 'fill_blank'
  options?: string[]
  correctAnswer: string
  explanation: string
  points: number
  order: number
  userAnswer?: string
  isCorrect?: boolean
}

export interface Quiz {
  id: string
  userId: string
  documentId?: string
  title: string
  subject?: string
  grade?: string
  type: 'multiple_choice' | 'true_false' | 'fill_blank' | 'mixed'
  questions: QuizQuestion[]
  totalQuestions: number
  timeLimit?: number // minutes
  attempts: QuizAttempt[]
  isPublic: boolean
  slug: string
  createdAt: string
  updatedAt: string
}

export interface QuizAttempt {
  id: string
  quizId: string
  userId: string
  score: number
  maxScore: number
  percentage: number
  answers: Array<{ questionId: string; answer: string; isCorrect: boolean }>
  timeTaken: number // seconds
  completedAt: string
}

export interface ExamQuestion {
  id: string
  examId: string
  question: string
  options: string[]
  correctAnswer: string
  points: number
  order: number
  userAnswer?: string
  isCorrect?: boolean
}

export interface MockExam {
  id: string
  userId: string
  title: string
  subject: string
  level: 'bac' | 'university'
  instructions: string
  questions: ExamQuestion[]
  totalQuestions: number
  totalPoints: number
  timeLimit: number // minutes
  attempts: MockExamAttempt[]
  isPublic: boolean
  slug: string
  createdAt: string
  updatedAt: string
}

export interface MockExamAttempt {
  id: string
  examId: string
  userId: string
  score: number
  maxScore: number
  percentage: number
  answers: Array<{ questionId: string; answer: string; isCorrect: boolean }>
  timeTaken: number // seconds
  completedAt: string
}

// =============================================================================
// AI
// =============================================================================

export enum GenerationType {
  SUMMARY = 'summary',
  FLASHCARDS = 'flashcards',
  QUIZ = 'quiz',
  MOCK_EXAM = 'mock_exam',
  CHAT = 'chat',
}

export interface AIGeneration {
  id: string
  userId: string
  type: GenerationType
  inputTokens: number
  outputTokens: number
  model: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  errorMessage?: string
  metadata: Record<string, unknown>
  createdAt: string
  completedAt?: string
}

// =============================================================================
// Study
// =============================================================================

export type DifficultyLevel = 'incepator' | 'intermediar' | 'avansat'

export interface StudySession {
  id: string
  userId: string
  type: 'flashcards' | 'quiz' | 'exam' | 'reading'
  resourceId: string // deck ID, quiz ID, exam ID, or document ID
  subject?: string
  durationSeconds: number
  score?: number
  cardsStudied?: number
  startedAt: string
  endedAt?: string
}

export interface Progress {
  userId: string
  subject: string
  totalSessions: number
  totalStudyTimeSeconds: number
  averageScore: number
  documentsCreated: number
  summariesCreated: number
  flashcardDecksCreated: number
  quizzesCompleted: number
  examsCompleted: number
  currentStreak: number // consecutive study days
  longestStreak: number
  lastStudiedAt: string
  updatedAt: string
}

export interface Achievement {
  id: string
  userId: string
  badgeId: string
  badge: Badge
  unlockedAt: string
}

export interface Badge {
  id: string
  name: string
  nameRo: string
  description: string
  descriptionRo: string
  iconUrl: string
  category: 'study' | 'streak' | 'score' | 'content' | 'social'
  condition: Record<string, unknown>
  points: number
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
}

// =============================================================================
// SEO
// =============================================================================

export interface SEOPage {
  id: string
  slug: string
  title: string
  metaTitle: string
  metaDescription: string
  ogImage?: string
  keywords: string[]
  subject?: string
  grade?: string
  content: string
  isPublished: boolean
  publishedAt?: string
  createdAt: string
  updatedAt: string
}

export interface SEOCategory {
  id: string
  name: string
  nameRo: string
  slug: string
  description: string
  metaTitle: string
  metaDescription: string
  ogImage?: string
  parentId?: string
  order: number
  isActive: boolean
  pageCount: number
  createdAt: string
  updatedAt: string
}

// =============================================================================
// Admin
// =============================================================================

export interface AdminStats {
  totalUsers: number
  activeUsersToday: number
  activeUsersThisMonth: number
  newUsersToday: number
  newUsersThisWeek: number
  newUsersThisMonth: number
  premiumSubscribers: number
  proSubscribers: number
  totalRevenueMTD: number // month-to-date in RON
  totalRevenueARR: number // annual recurring revenue in RON
  totalDocuments: number
  totalSummaries: number
  totalFlashcardDecks: number
  totalQuizzes: number
  totalMockExams: number
  totalAIGenerations: number
  aiCostMTD: number // USD
  updatedAt: string
}

export interface UserStats {
  userId: string
  documentsCount: number
  summariesCount: number
  flashcardDecksCount: number
  flashcardsCount: number
  quizzesCount: number
  quizAttemptsCount: number
  mockExamsCount: number
  mockExamAttemptsCount: number
  totalStudyTimeSeconds: number
  averageQuizScore: number
  averageExamScore: number
  currentStreak: number
  totalPoints: number
  rank?: number
  updatedAt: string
}

// =============================================================================
// Subscription & Plans
// =============================================================================

export enum PlanType {
  FREE = 'FREE',
  PREMIUM = 'PREMIUM',
  PRO = 'PRO',
}

export enum SubscriptionStatus {
  ACTIVE = 'active',
  CANCELED = 'canceled',
  INCOMPLETE = 'incomplete',
  INCOMPLETE_EXPIRED = 'incomplete_expired',
  PAST_DUE = 'past_due',
  TRIALING = 'trialing',
  UNPAID = 'unpaid',
}

export interface Plan {
  id: PlanType
  name: string
  nameRo: string
  description: string
  price: number // RON/month
  priceId: string
  features: string[]
  limits: {
    summariesPerMonth: number
    flashcardsPerMonth: number
    quizzesPerMonth: number
    mockExamsPerMonth: number
    storageGB: number
  }
  popular?: boolean
}

// =============================================================================
// API Responses
// =============================================================================

export interface APIResponse<T> {
  data: T | null
  error: string | null
  message?: string
  success: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  error: string | null
  success: boolean
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
    hasNextPage: boolean
    hasPreviousPage: boolean
  }
}
