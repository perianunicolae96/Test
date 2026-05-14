import { z } from 'zod'

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Adresa de email este obligatorie')
    .email('Adresa de email nu este validă'),
  password: z
    .string()
    .min(1, 'Parola este obligatorie')
    .min(6, 'Parola trebuie să aibă cel puțin 6 caractere'),
})

export type LoginFormData = z.infer<typeof loginSchema>

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(1, 'Numele este obligatoriu')
      .min(2, 'Numele trebuie să aibă cel puțin 2 caractere')
      .max(100, 'Numele nu poate depăși 100 de caractere')
      .regex(
        /^[a-zA-ZăâîșțĂÂÎȘȚşţŞŢ\s'-]+$/,
        'Numele poate conține doar litere, spații, apostrofuri și cratime'
      ),
    email: z
      .string()
      .min(1, 'Adresa de email este obligatorie')
      .email('Adresa de email nu este validă')
      .max(255, 'Adresa de email este prea lungă'),
    password: z
      .string()
      .min(1, 'Parola este obligatorie')
      .min(8, 'Parola trebuie să aibă cel puțin 8 caractere')
      .max(128, 'Parola nu poate depăși 128 de caractere')
      .regex(/[A-Z]/, 'Parola trebuie să conțină cel puțin o literă mare')
      .regex(/[0-9]/, 'Parola trebuie să conțină cel puțin o cifră'),
    confirmPassword: z.string().min(1, 'Confirmarea parolei este obligatorie'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Parolele nu coincid',
    path: ['confirmPassword'],
  })

export type RegisterFormData = z.infer<typeof registerSchema>

// ---------------------------------------------------------------------------
// Content generation
// ---------------------------------------------------------------------------

export const summarySchema = z.object({
  text: z
    .string()
    .min(1, 'Textul este obligatoriu')
    .min(100, 'Textul trebuie să aibă cel puțin 100 de caractere pentru a genera un rezumat')
    .max(50000, 'Textul nu poate depăși 50.000 de caractere'),
  language: z
    .string()
    .min(1, 'Limba este obligatorie')
    .default('română'),
  subject: z.string().max(100, 'Materia nu poate depăși 100 de caractere').optional(),
  title: z
    .string()
    .min(1, 'Titlul este obligatoriu')
    .max(255, 'Titlul nu poate depăși 255 de caractere')
    .optional(),
})

export type SummaryFormData = z.infer<typeof summarySchema>

export const quizGenerationSchema = z.object({
  text: z
    .string()
    .min(1, 'Textul este obligatoriu')
    .min(100, 'Textul trebuie să aibă cel puțin 100 de caractere pentru a genera un test')
    .max(50000, 'Textul nu poate depăși 50.000 de caractere'),
  questionCount: z
    .number({ error: 'Numărul de întrebări trebuie să fie un număr valid' })
    .int('Numărul de întrebări trebuie să fie un număr întreg')
    .min(3, 'Numărul minim de întrebări este 3')
    .max(50, 'Numărul maxim de întrebări este 50'),
  type: z.enum(['multiple_choice', 'true_false', 'fill_blank'] as const, {
    error: 'Tipul de test este invalid',
  }),
  subject: z.string().max(100, 'Materia nu poate depăși 100 de caractere').optional(),
  title: z
    .string()
    .max(255, 'Titlul nu poate depăși 255 de caractere')
    .optional(),
})

export type QuizGenerationFormData = z.infer<typeof quizGenerationSchema>

export const flashcardGenerationSchema = z.object({
  text: z
    .string()
    .min(1, 'Textul este obligatoriu')
    .min(50, 'Textul trebuie să aibă cel puțin 50 de caractere')
    .max(50000, 'Textul nu poate depăși 50.000 de caractere'),
  count: z
    .number({ error: 'Numărul de flashcard-uri trebuie să fie un număr valid' })
    .int('Trebuie să fie un număr întreg')
    .min(3, 'Numărul minim de flashcard-uri este 3')
    .max(50, 'Numărul maxim de flashcard-uri este 50'),
  subject: z.string().max(100, 'Materia nu poate depăși 100 de caractere').optional(),
  deckTitle: z
    .string()
    .min(1, 'Titlul pachetului este obligatoriu')
    .max(255, 'Titlul nu poate depăși 255 de caractere')
    .optional(),
})

export type FlashcardGenerationFormData = z.infer<typeof flashcardGenerationSchema>

export const mockExamGenerationSchema = z.object({
  subject: z
    .string()
    .min(1, 'Materia este obligatorie')
    .max(100, 'Materia nu poate depăși 100 de caractere'),
  level: z.enum(['bac', 'university'] as const, {
    error: 'Nivelul examenului este invalid',
  }),
  questionCount: z
    .number({ error: 'Numărul de întrebări trebuie să fie un număr valid' })
    .int('Trebuie să fie un număr întreg')
    .min(5, 'Numărul minim de întrebări este 5')
    .max(100, 'Numărul maxim de întrebări este 100'),
})

export type MockExamGenerationFormData = z.infer<typeof mockExamGenerationSchema>

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------

export const profileUpdateSchema = z.object({
  name: z
    .string()
    .min(2, 'Numele trebuie să aibă cel puțin 2 caractere')
    .max(100, 'Numele nu poate depăși 100 de caractere')
    .regex(
      /^[a-zA-ZăâîșțĂÂÎȘȚşţŞŢ\s'-]+$/,
      'Numele poate conține doar litere, spații, apostrofuri și cratime'
    )
    .optional(),
  bio: z
    .string()
    .max(500, 'Biografia nu poate depăși 500 de caractere')
    .optional(),
  school: z
    .string()
    .max(200, 'Numele școlii nu poate depăși 200 de caractere')
    .optional(),
  grade: z
    .string()
    .max(50, 'Clasa nu poate depăși 50 de caractere')
    .optional(),
  city: z
    .string()
    .max(100, 'Orașul nu poate depăși 100 de caractere')
    .optional(),
  county: z
    .string()
    .max(100, 'Județul nu poate depăși 100 de caractere')
    .optional(),
  subjects: z
    .array(z.string().max(100))
    .max(10, 'Poți selecta maximum 10 materii')
    .optional(),
  avatarUrl: z.string().url('URL-ul avatarului nu este valid').optional(),
})

export type ProfileUpdateFormData = z.infer<typeof profileUpdateSchema>

// ---------------------------------------------------------------------------
// Contact
// ---------------------------------------------------------------------------

export const contactSchema = z.object({
  name: z
    .string()
    .min(2, 'Numele trebuie să aibă cel puțin 2 caractere')
    .max(100, 'Numele nu poate depăși 100 de caractere'),
  email: z
    .string()
    .min(1, 'Adresa de email este obligatorie')
    .email('Adresa de email nu este validă'),
  subject: z
    .string()
    .min(5, 'Subiectul trebuie să aibă cel puțin 5 caractere')
    .max(200, 'Subiectul nu poate depăși 200 de caractere'),
  message: z
    .string()
    .min(20, 'Mesajul trebuie să aibă cel puțin 20 de caractere')
    .max(2000, 'Mesajul nu poate depăși 2000 de caractere'),
})

export type ContactFormData = z.infer<typeof contactSchema>
