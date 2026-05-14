'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Mail, AlertCircle, CheckCircle2, ArrowLeft } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

// ---------------------------------------------------------------------------
// Schema
// ---------------------------------------------------------------------------
const resetSchema = z.object({
  email: z
    .string()
    .min(1, 'Adresa de email este obligatorie')
    .email('Adresa de email nu este validă'),
})

type ResetFormData = z.infer<typeof resetSchema>

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function ResetareParolaPage() {
  const supabase = createClient()

  const [serverError, setServerError] = useState<string | null>(null)
  const [successEmail, setSuccessEmail] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormData>({
    resolver: zodResolver(resetSchema),
    defaultValues: { email: '' },
  })

  // -------------------------------------------------------------------------
  // Handler
  // -------------------------------------------------------------------------
  const onSubmit = async (data: ResetFormData) => {
    setServerError(null)

    const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: `${window.location.origin}/callback?type=recovery`,
    })

    if (error) {
      setServerError(mapResetError(error.message))
      return
    }

    setSuccessEmail(data.email)
  }

  // -------------------------------------------------------------------------
  // Success state
  // -------------------------------------------------------------------------
  if (successEmail) {
    return (
      <div className="space-y-6">
        {/* Success icon */}
        <div className="flex justify-center">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30">
            <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
        </div>

        {/* Message */}
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold text-[--color-foreground] tracking-tight">
            Email trimis!
          </h1>
          <p className="text-sm text-[--color-muted-foreground] leading-relaxed max-w-sm mx-auto">
            Am trimis un link de resetare a parolei la{' '}
            <span className="font-semibold text-[--color-foreground]">{successEmail}</span>.
            Verifică inbox-ul și urmează instrucțiunile din email.
          </p>
        </div>

        {/* Info box */}
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 dark:border-blue-800/50 dark:bg-blue-950/30">
          <p className="text-sm text-blue-700 dark:text-blue-400 leading-relaxed">
            Link-ul este valabil timp de <span className="font-semibold">1 oră</span>. Nu ai
            primit emailul? Verifică și folderul de spam sau{' '}
            <button
              type="button"
              onClick={() => setSuccessEmail(null)}
              className="underline font-medium hover:no-underline transition-all"
            >
              încearcă din nou
            </button>
            .
          </p>
        </div>

        {/* Back to login */}
        <div className="flex justify-center">
          <Link
            href="/autentificare"
            className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
          >
            <ArrowLeft className="size-4" />
            Înapoi la autentificare
          </Link>
        </div>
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
          Resetează parola
        </h1>
        <p className="text-sm text-[--color-muted-foreground] leading-relaxed">
          Introdu adresa de email și îți vom trimite un link pentru a-ți reseta parola.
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
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="exemplu@email.com"
          leftIcon={<Mail />}
          error={errors.email?.message}
          {...register('email')}
        />

        <Button
          type="submit"
          size="lg"
          loading={isSubmitting}
          className="w-full"
        >
          Trimite link de resetare
        </Button>
      </form>

      {/* Back to login */}
      <div className="flex justify-center">
        <Link
          href="/autentificare"
          className="inline-flex items-center gap-2 text-sm font-medium text-[--color-muted-foreground] hover:text-[--color-foreground] transition-colors"
        >
          <ArrowLeft className="size-4" />
          Înapoi la autentificare
        </Link>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function mapResetError(message: string): string {
  const lower = message.toLowerCase()

  if (lower.includes('user not found') || lower.includes('no user found')) {
    return 'Nu există niciun cont cu această adresă de email.'
  }
  if (lower.includes('too many requests') || lower.includes('rate limit')) {
    return 'Prea multe încercări. Așteaptă câteva minute și încearcă din nou.'
  }
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'Eroare de conexiune. Verifică internetul și încearcă din nou.'
  }

  return 'A apărut o eroare. Încearcă din nou sau contactează suportul.'
}
