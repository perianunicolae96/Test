import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(_request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return Response.json(
        { error: 'Neautentificat. Te rugăm să te autentifici.' },
        { status: 401 }
      )
    }

    // Fetch profile stats (XP, level, streaks)
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('xp_points, level, current_streak, longest_streak, subscription_plan')
      .eq('id', user.id)
      .single()

    // Fetch content counts in parallel
    const [
      { count: summariesCount },
      { count: flashcardDecksCount },
      { count: flashcardsCount },
      { count: quizzesCount },
      { count: quizAttemptsCount },
      { count: mockExamsCount },
      { count: mockExamAttemptsCount },
      { count: documentsCount },
    ] = await Promise.all([
      supabase
        .from('summaries')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id),
      supabase
        .from('flashcard_decks')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id),
      supabase
        .from('flashcards')
        .select('id', { count: 'exact', head: true })
        .eq('deck_id', user.id), // joined via deck
      supabase
        .from('quizzes')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id),
      supabase
        .from('quiz_attempts')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id),
      supabase
        .from('mock_exams')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id),
      supabase
        .from('mock_exam_attempts')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id),
      supabase
        .from('documents')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id),
    ])

    // Fetch average quiz score
    const { data: quizScores } = await supabase
      .from('quiz_attempts')
      .select('percentage')
      .eq('user_id', user.id)
      .order('completed_at', { ascending: false })
      .limit(50)

    const averageQuizScore =
      quizScores && quizScores.length > 0
        ? Math.round(
            quizScores.reduce((sum, a) => sum + (a.percentage ?? 0), 0) / quizScores.length
          )
        : 0

    // Fetch average exam score
    const { data: examScores } = await supabase
      .from('mock_exam_attempts')
      .select('percentage')
      .eq('user_id', user.id)
      .order('completed_at', { ascending: false })
      .limit(50)

    const averageExamScore =
      examScores && examScores.length > 0
        ? Math.round(
            examScores.reduce((sum, a) => sum + (a.percentage ?? 0), 0) / examScores.length
          )
        : 0

    // Fetch total study time from study sessions
    const { data: studySessions } = await supabase
      .from('study_sessions')
      .select('duration_seconds')
      .eq('user_id', user.id)

    const totalStudyTimeSeconds = studySessions
      ? studySessions.reduce((sum, s) => sum + (s.duration_seconds ?? 0), 0)
      : 0

    return Response.json({
      success: true,
      stats: {
        userId: user.id,
        xpPoints: profile?.xp_points ?? 0,
        level: profile?.level ?? 1,
        currentStreak: profile?.current_streak ?? 0,
        longestStreak: profile?.longest_streak ?? 0,
        subscriptionPlan: profile?.subscription_plan ?? 'free',
        documentsCount: documentsCount ?? 0,
        summariesCount: summariesCount ?? 0,
        flashcardDecksCount: flashcardDecksCount ?? 0,
        flashcardsCount: flashcardsCount ?? 0,
        quizzesCount: quizzesCount ?? 0,
        quizAttemptsCount: quizAttemptsCount ?? 0,
        mockExamsCount: mockExamsCount ?? 0,
        mockExamAttemptsCount: mockExamAttemptsCount ?? 0,
        averageQuizScore,
        averageExamScore,
        totalStudyTimeSeconds,
        totalStudyTimeMinutes: Math.floor(totalStudyTimeSeconds / 60),
      },
    })
  } catch (error) {
    console.error('[GET /api/user/stats]', error)
    const message =
      error instanceof Error ? error.message : 'Eroare internă. Te rugăm să încerci din nou.'
    return Response.json({ error: message }, { status: 500 })
  }
}
