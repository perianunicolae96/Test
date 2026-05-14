import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateMockExam } from '@/lib/openai'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return Response.json({ error: 'Neautentificat. Te rugăm să te autentifici.' }, { status: 401 })
    }

    // Check if user has premium/pro plan
    const { data: subscription } = await supabase
      .from('user_subscriptions')
      .select('plan_type, status')
      .eq('user_id', user.id)
      .single()

    const plan = subscription?.plan_type ?? 'FREE'
    const isPaidPlan = plan === 'PREMIUM' || plan === 'PRO'

    // FREE plan: check usage limits; paid plans: allow per their limits
    if (!isPaidPlan) {
      const { data: usageOk, error: usageError } = await supabase.rpc('increment_ai_usage', {
        p_user_id: user.id,
        p_type: 'mock_exam',
      })

      if (usageError || !usageOk) {
        return Response.json(
          {
            error:
              'Ai atins limita simulărilor pentru planul gratuit. Fă upgrade la Premium pentru mai multe simulări.',
            code: 'LIMIT_REACHED',
          },
          { status: 403 }
        )
      }
    }

    const body = await request.json()
    const { subject, level, year } = body as {
      subject?: string
      level?: string
      year?: number
    }

    if (!subject || typeof subject !== 'string' || subject.trim().length === 0) {
      return Response.json({ error: 'Materia este obligatorie.' }, { status: 400 })
    }

    const validLevels = ['bac', 'university']
    const examLevel = validLevels.includes(level ?? '') ? (level as 'bac' | 'university') : 'bac'

    // Generate mock exam
    const examData = await generateMockExam(subject, examLevel)

    // Save to ai_generations
    const { data: generation } = await supabase
      .from('ai_generations')
      .insert({
        user_id: user.id,
        type: 'mock_exam',
        status: 'completed',
        metadata: { subject, level: examLevel, year: year ?? null },
      })
      .select('id')
      .single()

    // Calculate total points
    const totalPoints = examData.questions.reduce((sum, q) => sum + q.points, 0) + 10 // +10 bonus for official format

    // Create mock exam record
    const { data: exam, error: examError } = await supabase
      .from('mock_exams')
      .insert({
        user_id: user.id,
        title: examData.title,
        subject,
        level: examLevel,
        instructions: examData.instructions,
        total_questions: examData.questions.length,
        total_points: totalPoints,
        time_limit: examLevel === 'bac' ? 180 : 120,
        generation_id: generation?.id ?? null,
      })
      .select('id')
      .single()

    if (examError || !exam) {
      console.error('[exam] exam insert error:', examError)
      return Response.json({ error: 'Nu s-a putut salva simularea.' }, { status: 500 })
    }

    // Batch insert questions
    const questionRows = examData.questions.map((q, idx) => ({
      exam_id: exam.id,
      question: q.question,
      options: q.options,
      correct_answer: q.correctAnswer,
      points: q.points,
      order: idx,
    }))

    const { data: insertedQuestions, error: questionsError } = await supabase
      .from('mock_exam_questions')
      .insert(questionRows)
      .select('id, question, options, correct_answer, points, order')

    if (questionsError) {
      console.error('[exam] questions insert error:', questionsError)
    }

    return Response.json({
      success: true,
      examId: exam.id,
      exam: {
        id: exam.id,
        title: examData.title,
        subject,
        level: examLevel,
        instructions: examData.instructions,
        totalQuestions: examData.questions.length,
        totalPoints: totalPoints,
        timeLimit: examLevel === 'bac' ? 180 : 120,
        questions: insertedQuestions ?? examData.questions.map((q, i) => ({ ...q, order: i })),
      },
    })
  } catch (error) {
    console.error('[POST /api/ai/exam]', error)
    const message =
      error instanceof Error ? error.message : 'Eroare internă. Te rugăm să încerci din nou.'
    return Response.json({ error: message }, { status: 500 })
  }
}
