import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateQuiz } from '@/lib/openai'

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
    const { text, count = 5, type = 'multiple_choice', subject } = body as {
      text?: string
      count?: number
      type?: 'multiple_choice' | 'true_false' | 'fill_blank'
      subject?: string
    }

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return Response.json({ error: 'Textul este obligatoriu.' }, { status: 400 })
    }

    const validTypes = ['multiple_choice', 'true_false', 'fill_blank']
    const quizType = validTypes.includes(type) ? type : 'multiple_choice'
    const questionCount = Math.min(Math.max(Number(count) || 5, 1), 30)

    // Check usage limits via RPC
    const { data: usageOk, error: usageError } = await supabase.rpc('increment_ai_usage', {
      p_user_id: user.id,
      p_type: 'quiz',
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

    // Generate quiz questions
    const questions = await generateQuiz(
      text,
      questionCount,
      quizType as 'multiple_choice' | 'true_false' | 'fill_blank'
    )

    // Save to ai_generations
    const { data: generation } = await supabase
      .from('ai_generations')
      .insert({
        user_id: user.id,
        type: 'quiz',
        status: 'completed',
        metadata: { questionCount: questions.length, quizType, subject: subject ?? null },
      })
      .select('id')
      .single()

    // Create quiz record
    const { data: quiz, error: quizError } = await supabase
      .from('quizzes')
      .insert({
        user_id: user.id,
        title: subject ? `Test - ${subject}` : 'Test generat cu AI',
        subject: subject ?? null,
        type: quizType,
        total_questions: questions.length,
        generation_id: generation?.id ?? null,
      })
      .select('id')
      .single()

    if (quizError || !quiz) {
      console.error('[quiz] quiz insert error:', quizError)
      return Response.json({ error: 'Nu s-a putut salva testul.' }, { status: 500 })
    }

    // Batch insert questions
    const questionRows = questions.map((q, idx) => ({
      quiz_id: quiz.id,
      question: q.question,
      type: quizType,
      options: q.options ?? null,
      correct_answer: q.correctAnswer,
      explanation: q.explanation,
      points: 10,
      order: idx,
    }))

    const { data: insertedQuestions, error: questionsError } = await supabase
      .from('quiz_questions')
      .insert(questionRows)
      .select('id, question, type, options, correct_answer, explanation, points, order')

    if (questionsError) {
      console.error('[quiz] questions insert error:', questionsError)
    }

    return Response.json({
      success: true,
      quizId: quiz.id,
      questions:
        insertedQuestions ??
        questions.map((q, i) => ({
          ...q,
          order: i,
          points: 10,
        })),
    })
  } catch (error) {
    console.error('[POST /api/ai/quiz]', error)
    const message =
      error instanceof Error ? error.message : 'Eroare internă. Te rugăm să încerci din nou.'
    return Response.json({ error: message }, { status: 500 })
  }
}
