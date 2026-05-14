import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { chatWithTutor } from '@/lib/openai'

interface Message {
  role: 'user' | 'assistant'
  content: string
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

    const body = await request.json()
    const { messages, subject, conversationId } = body as {
      messages?: Message[]
      subject?: string
      conversationId?: string
    }

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return Response.json({ error: 'Mesajele sunt obligatorii.' }, { status: 400 })
    }

    // Validate messages format
    const validMessages = messages.filter(
      (m) =>
        m &&
        typeof m === 'object' &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0
    )

    if (validMessages.length === 0) {
      return Response.json({ error: 'Format invalid pentru mesaje.' }, { status: 400 })
    }

    // Limit conversation length
    const recentMessages = validMessages.slice(-20)

    // Check tutor usage limits via RPC
    const { data: usageOk, error: usageError } = await supabase.rpc('increment_ai_usage', {
      p_user_id: user.id,
      p_type: 'chat',
    })

    if (usageError || !usageOk) {
      return Response.json(
        {
          error:
            'Ai atins limita de mesaje pentru astăzi. Fă upgrade la Premium pentru mai multe mesaje.',
          code: 'LIMIT_REACHED',
        },
        { status: 403 }
      )
    }

    // Build context string
    const context = subject ? `Materia studiată: ${subject}` : undefined

    // Call tutor AI
    const reply = await chatWithTutor(recentMessages, context)

    // Save or update conversation
    let activeConversationId = conversationId

    if (activeConversationId) {
      // Append messages to existing conversation
      await supabase
        .from('tutor_conversations')
        .update({
          messages: recentMessages.concat({ role: 'assistant', content: reply }),
          updated_at: new Date().toISOString(),
        })
        .eq('id', activeConversationId)
        .eq('user_id', user.id)
    } else {
      // Create new conversation
      const { data: conversation } = await supabase
        .from('tutor_conversations')
        .insert({
          user_id: user.id,
          subject: subject ?? null,
          messages: recentMessages.concat({ role: 'assistant', content: reply }),
        })
        .select('id')
        .single()

      activeConversationId = conversation?.id
    }

    // Log to ai_generations
    await supabase.from('ai_generations').insert({
      user_id: user.id,
      type: 'chat',
      status: 'completed',
      metadata: {
        subject: subject ?? null,
        conversationId: activeConversationId ?? null,
        messageCount: recentMessages.length,
      },
    })

    return Response.json({
      success: true,
      reply,
      conversationId: activeConversationId ?? null,
    })
  } catch (error) {
    console.error('[POST /api/ai/tutor]', error)
    const message =
      error instanceof Error ? error.message : 'Eroare internă. Te rugăm să încerci din nou.'
    return Response.json({ error: message }, { status: 500 })
  }
}
