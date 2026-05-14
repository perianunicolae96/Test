import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateFlashcards } from '@/lib/openai'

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
    const { text, count = 10, deckTitle } = body as {
      text?: string
      count?: number
      deckTitle?: string
    }

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return Response.json({ error: 'Textul este obligatoriu.' }, { status: 400 })
    }

    const cardCount = Math.min(Math.max(Number(count) || 10, 1), 50)

    // Check usage limits via RPC
    const { data: usageOk, error: usageError } = await supabase.rpc('increment_ai_usage', {
      p_user_id: user.id,
      p_type: 'flashcards',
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

    // Generate flashcards with OpenAI
    const cards = await generateFlashcards(text, cardCount)

    // Save to ai_generations
    const { data: generation } = await supabase
      .from('ai_generations')
      .insert({
        user_id: user.id,
        type: 'flashcards',
        status: 'completed',
        metadata: { cardCount: cards.length, textLength: text.length },
      })
      .select('id')
      .single()

    // Create flashcard deck
    const title = deckTitle?.trim() || `Flashcards generate cu AI`
    const { data: deck, error: deckError } = await supabase
      .from('flashcard_decks')
      .insert({
        user_id: user.id,
        title,
        total_cards: cards.length,
        generation_id: generation?.id ?? null,
      })
      .select('id')
      .single()

    if (deckError || !deck) {
      console.error('[flashcards] deck insert error:', deckError)
      return Response.json({ error: 'Nu s-a putut salva pachetul de flashcards.' }, { status: 500 })
    }

    // Batch insert flashcards
    const flashcardRows = cards.map((card, idx) => ({
      deck_id: deck.id,
      front: card.front,
      back: card.back,
      order: idx,
      difficulty: 'intermediar',
      review_count: 0,
      correct_count: 0,
      incorrect_count: 0,
    }))

    const { data: insertedCards, error: cardsError } = await supabase
      .from('flashcards')
      .insert(flashcardRows)
      .select('id, front, back, order, difficulty')

    if (cardsError) {
      console.error('[flashcards] cards insert error:', cardsError)
    }

    return Response.json({
      success: true,
      deckId: deck.id,
      flashcards: insertedCards ?? cards.map((c, i) => ({ ...c, order: i })),
    })
  } catch (error) {
    console.error('[POST /api/ai/flashcards]', error)
    const message =
      error instanceof Error ? error.message : 'Eroare internă. Te rugăm să încerci din nou.'
    return Response.json({ error: message }, { status: 500 })
  }
}
