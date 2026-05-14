'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Mail, Lock, User, AlertCircle, CheckCircle2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { registerSchema, type RegisterFormData } from '@/lib/validations'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

// ---------------------------------------------------------------------------
// Google icon SVG
// ---------------------------------------------------------------------------
function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  )
}

// ---------------------------------------------------------------------------
// Password strength helpers
// ---------------------------------------------------------------------------
type StrengthLevel = 'slabă' | 'medie' | 'puternică'

function getPasswordStrength(password: string): {
  level: StrengthLevel
  score: number
  color: string
  bgColor: string
} {
  if (!password) return { level: 'slabă', score: 0, color: 'text-slate-400', bgColor: 'bg-slate-200 dark:bg-slate-700' }

  let score = 0
  if (password.length >= 8) score++
  if (password.length >= 12) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^a-zA-Z0-9]/.test(password)) score++

  if (score <= 2) return { level: 'slabă', score: 1, color: 'text-red-500', bgColor: 'bg-red-500' }
  if (score <= 3) return { level: 'medie', score: 2, color: 'text-amber-500', bgColor: 'bg-amber-500' }
  return { level: 'puternică', score: 3, color: 'text-green-500', bgColor: 'bg-green-500' }
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function InregistrarePage() {
  const supabase = createClient()

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [successEmail, setSuccessEmail] = useState<string | null>(null)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [termsError, setTermsError] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  })

  const passwordValue = watch('password', '')
  const strength = useMemo(() => getPasswordStrength(passwordValue), [passwordValue])

  // -------------------------------------------------------------------------
  // Handlers
  // -------------------------------------------------------------------------
  const onSubmit = async (data: RegisterFormData) => {
    setServerError(null)
    setTermsError(false)

    if (!termsAccepted) {
      setTermsError(true)
      return
    }

    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { full_name: data.name },
        emailRedirectTo: `${window.location.origin}/callback`,
      },
    })

    if (error) {
      setServerError(mapSignUpError(error.message))
      return
    }

    setSuccessEmail(data.email)
  }

  const handleGoogleRegister = async () => {
    setIsGoogleLoading(true)
    setServerError(null)

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/callback`,
      },
    })

    if (error) {
      setServerError('Înregistrarea cu Google a eșuat. Încearcă din nou.')
      setIsGoogleLoading(false)
    }
  }

  // -------------------------------------------------------------------------
  // Success state
  // -------------------------------------------------------------------------
  if (successEmail) {
    return (
      <div className="space-y-6 text-center">
        <div className="flex justify-center">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30">
            <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-[--color-foreground]">Cont creat cu succes!</h2>
          <p className="text-[--color-muted-foreground] text-sm leading-relaxed max-w-sm mx-auto">
            Am trimis un email de confirmare la{' '}
            <span className="font-semibold text-[--color-foreground]">{successEmail}</span>.
            Verifică inbox-ul și dă click pe link pentru a-ți activa contul.
          </p>
        </div>
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 dark:border-blue-800/50 dark:bg-blue-950/30 text-left">
          <p className="text-sm text-blue-700 dark:text-blue-400">
            Nu ai primit emailul? Verifică și folderul de spam sau{' '}
            <button
              type="button"
              onClick={() => setSuccessEmail(null)}
              className="underline font-medium hover:no-underline"
            >
              încearcă din nou
            </button>
            .
          </p>
        </div>
        <Link
          href="/autentificare"
          className="inline-block text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
        >
          ← Înapoi la autentificare
        </Link>
      </div>
    )
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold text-[--color-foreground] tracking-tight">
          Creează contul tău
        </h1>
        <p className="text-sm text-[--color-muted-foreground]">
          Alătură-te celor{' '}
          <span className="font-semibold text-[--color-foreground]">50.000+</span> elevi
        </p>
      </div>

      {/* Server error */}
      {serverError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 dark:border-red-800/50 dark:bg-red-950/30">
          <AlertCircle className="mt-0.5 size-4 flex-shrink-0 text-red-500" />
          <p className="text-sm text-red-700 dark:text-red-400">{serverError}</p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Input
          label="Nume complet"
          type="text"
          autoComplete="name"
          placeholder="Ion Popescu"
          leftIcon={<User />}
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="exemplu@email.com"
          leftIcon={<Mail />}
          error={errors.email?.message}
          {...register('email')}
        />

        {/* Password with strength indicator */}
        <div className="space-y-2">
          <Input
            label="Parolă"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Minim 8 caractere"
            leftIcon={<Lock />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="pointer-events-auto text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                aria-label={showPassword ? 'Ascunde parola' : 'Arată parola'}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            }
            error={errors.password?.message}
            {...register('password')}
          />

          {/* Strength indicator */}
          {passwordValue && (
            <div className="space-y-1.5">
              <div className="flex gap-1">
                {[1, 2, 3].map((bar) => (
                  <div
                    key={bar}
                    className={cn(
                      'h-1.5 flex-1 rounded-full transition-all duration-300',
                      bar <= strength.score ? strength.bgColor : 'bg-slate-200 dark:bg-slate-700'
                    )}
                  />
                ))}
              </div>
              <p className={cn('text-xs font-medium', strength.color)}>
                Puterea parolei:{' '}
                <span className="capitalize">{strength.level}</span>
              </p>
            </div>
          )}
        </div>

        <Input
          label="Confirmă parola"
          type={showConfirm ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Repetă parola"
          leftIcon={<Lock />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="pointer-events-auto text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              aria-label={showConfirm ? 'Ascunde parola' : 'Arată parola'}
            >
              {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          }
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        {/* Terms checkbox */}
        <div className="space-y-1">
          <label className="flex items-start gap-2.5 cursor-pointer group">
            <input
              type="checkbox"
              checked={termsAccepted}
              onChange={(e) => {
                setTermsAccepted(e.target.checked)
                if (e.target.checked) setTermsError(false)
              }}
              className="mt-0.5 h-4 w-4 flex-shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-600 cursor-pointer"
            />
            <span className="text-sm text-[--color-muted-foreground] group-hover:text-[--color-foreground] transition-colors leading-snug">
              Sunt de acord cu{' '}
              <Link
                href="/termeni"
                className="font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                target="_blank"
              >
                Termenii și Condițiile
              </Link>{' '}
              și{' '}
              <Link
                href="/confidentialitate"
                className="font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                target="_blank"
              >
                Politica de Confidențialitate
              </Link>
            </span>
          </label>
          {termsError && (
            <p className="text-xs font-medium text-red-500 dark:text-red-400 flex items-center gap-1 ml-6" role="alert">
              Trebuie să accepți termenii pentru a continua.
            </p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          loading={isSubmitting}
          className="w-full"
        >
          Creează cont gratuit
        </Button>
      </form>

      {/* OR divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[--color-border]" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-[--color-background] px-3 text-[--color-muted-foreground]">
            sau continuă cu
          </span>
        </div>
      </div>

      {/* Google OAuth */}
      <button
        type="button"
        onClick={handleGoogleRegister}
        disabled={isGoogleLoading || isSubmitting}
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-[--color-border] bg-[--color-card] px-4 py-2.5 text-sm font-medium text-[--color-foreground] shadow-sm transition-all hover:bg-[--color-muted] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98]"
      >
        {isGoogleLoading ? (
          <svg className="size-4 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : (
          <GoogleIcon className="size-5 flex-shrink-0" />
        )}
        Continuă cu Google
      </button>

      {/* Login link */}
      <p className="text-center text-sm text-[--color-muted-foreground]">
        Ai deja cont?{' '}
        <Link
          href="/autentificare"
          className="font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
        >
          Autentifică-te
        </Link>
      </p>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function mapSignUpError(message: string): string {
  const lower = message.toLowerCase()

  if (lower.includes('user already registered') || lower.includes('already exists')) {
    return 'Există deja un cont cu această adresă de email. Încearcă să te autentifici.'
  }
  if (lower.includes('password') && lower.includes('weak')) {
    return 'Parola este prea slabă. Folosește cel puțin 8 caractere, o literă mare și o cifră.'
  }
  if (lower.includes('invalid email')) {
    return 'Adresa de email nu este validă.'
  }
  if (lower.includes('too many requests') || lower.includes('rate limit')) {
    return 'Prea multe încercări. Așteaptă câteva minute și încearcă din nou.'
  }
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'Eroare de conexiune. Verifică internetul și încearcă din nou.'
  }

  return 'A apărut o eroare la crearea contului. Încearcă din nou.'
}
