import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateSummary } from '@/lib/openai'

// Simple in-memory rate limiter (per-user, resets on cold start)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

function checkRateLimit(userId: string): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(userId)

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + 60_000 })
    return true
  }

  if (entry.count >= 10) return false

  entry.count++
  return true
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return Response.json({ error: 'Neautentificat. Te rugăm să te autentifici.' }, { status: 401 })
    }

    if (!checkRateLimit(user.id)) {
      return Response.json(
        { error: 'Prea multe cereri. Încearcă din nou peste un minut.' },
        { status: 429 }
      )
    }

    const body = await request.json()
    const { text, subject } = body as { text?: string; subject?: string }

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return Response.json({ error: 'Textul este obligatoriu.' }, { status: 400 })
    }

    // Check usage limits via RPC
    const { data: usageOk, error: usageError } = await supabase.rpc('increment_ai_usage', {
      p_user_id: user.id,
      p_type: 'summary',
    })

    if (usageError || !usageOk) {
      return Response.json(
        {
          error:
            'Ai atins limita planului gratuit. Fă upgrade la Premium pentru acces nelimitat.',
          code: 'LIMIT_REACHED',
        },
        { status: 403 }
      )
    }

    // Generate summary with OpenAI
    const result = await generateSummary(text)

    // Save to ai_generations table
    const { data: generation } = await supabase
      .from('ai_generations')
      .insert({
        user_id: user.id,
        type: 'summary',
        status: 'completed',
        metadata: { subject: subject ?? null, textLength: text.length },
      })
      .select('id')
      .single()

    // Save to summaries table
    const { data: summary, error: summaryError } = await supabase
      .from('summaries')
      .insert({
        user_id: user.id,
        title: subject ? `Rezumat - ${subject}` : 'Rezumat generat cu AI',
        original_text: text,
        summary: result.summary,
        key_ideas: result.keyIdeas,
        concepts: result.concepts,
        exam_notes: result.examNotes,
        subject: subject ?? null,
        language: 'română',
        generation_id: generation?.id ?? null,
      })
      .select('id')
      .single()

    if (summaryError) {
      console.error('[summary] DB insert error:', summaryError)
    }

    return Response.json({
      success: true,
      summaryId: summary?.id ?? null,
      summary: result.summary,
      keyIdeas: result.keyIdeas,
      concepts: result.concepts,
      examNotes: result.examNotes,
    })
  } catch (error) {
    console.error('[POST /api/ai/summary]', error)
    const message =
      error instanceof Error ? error.message : 'Eroare internă. Te rugăm să încerci din nou.'
    return Response.json({ error: message }, { status: 500 })
  }
}
