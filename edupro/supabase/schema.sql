-- ============================================================
-- EduPro - Complete Database Schema
-- Romanian AI Learning Platform
-- ============================================================

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE subscription_plan AS ENUM ('free', 'premium', 'pro');
CREATE TYPE subscription_status AS ENUM ('active', 'inactive', 'past_due', 'canceled', 'trialing');
CREATE TYPE generation_type AS ENUM ('summary', 'flashcards', 'quiz', 'mock_exam', 'explanation', 'study_guide');
CREATE TYPE quiz_type AS ENUM ('multiple_choice', 'true_false', 'fill_blank');
CREATE TYPE difficulty_level AS ENUM ('easy', 'medium', 'hard');
CREATE TYPE exam_level AS ENUM ('bac', 'university', 'middle_school', 'general');
CREATE TYPE study_mode AS ENUM ('fast', 'exam_cram', 'deep_understanding', 'audio');
CREATE TYPE document_type AS ENUM ('pdf', 'docx', 'txt', 'paste');
CREATE TYPE achievement_category AS ENUM ('study', 'streak', 'quiz', 'social', 'milestone');

-- ============================================================
-- USERS TABLE (extends Supabase auth.users)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  school TEXT,
  grade_level TEXT,
  county TEXT,
  city TEXT,
  subscription_plan subscription_plan NOT NULL DEFAULT 'free',
  subscription_id TEXT,
  stripe_customer_id TEXT UNIQUE,
  ai_generations_used INTEGER NOT NULL DEFAULT 0,
  ai_generations_limit INTEGER NOT NULL DEFAULT 10,
  uploads_used INTEGER NOT NULL DEFAULT 0,
  uploads_limit INTEGER NOT NULL DEFAULT 3,
  xp_points INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_activity_date DATE,
  total_study_minutes INTEGER NOT NULL DEFAULT 0,
  weekly_goal_minutes INTEGER NOT NULL DEFAULT 60,
  notifications_enabled BOOLEAN NOT NULL DEFAULT true,
  email_notifications BOOLEAN NOT NULL DEFAULT true,
  dark_mode_preference TEXT DEFAULT 'system',
  preferred_subjects TEXT[] DEFAULT '{}',
  is_admin BOOLEAN NOT NULL DEFAULT false,
  is_banned BOOLEAN NOT NULL DEFAULT false,
  ban_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- SUBSCRIPTIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
  stripe_subscription_id TEXT UNIQUE,
  stripe_customer_id TEXT,
  stripe_price_id TEXT,
  plan subscription_plan NOT NULL DEFAULT 'free',
  status subscription_status NOT NULL DEFAULT 'active',
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT false,
  canceled_at TIMESTAMPTZ,
  trial_start TIMESTAMPTZ,
  trial_end TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- UPLOADED DOCUMENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.uploaded_documents (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  file_name TEXT,
  file_type document_type NOT NULL DEFAULT 'paste',
  file_size INTEGER,
  storage_path TEXT,
  content TEXT NOT NULL,
  subject TEXT,
  grade_level TEXT,
  word_count INTEGER,
  language TEXT NOT NULL DEFAULT 'ro',
  is_public BOOLEAN NOT NULL DEFAULT false,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- AI GENERATIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.ai_generations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
  document_id UUID REFERENCES public.uploaded_documents(id) ON DELETE SET NULL,
  generation_type generation_type NOT NULL,
  input_text TEXT,
  output_data JSONB NOT NULL,
  model_used TEXT NOT NULL DEFAULT 'gpt-4o-mini',
  tokens_used INTEGER,
  processing_time_ms INTEGER,
  subject TEXT,
  grade_level TEXT,
  is_bookmarked BOOLEAN NOT NULL DEFAULT false,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- SUMMARIES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.summaries (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
  generation_id UUID REFERENCES public.ai_generations(id) ON DELETE CASCADE,
  document_id UUID REFERENCES public.uploaded_documents(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  key_ideas TEXT[] NOT NULL DEFAULT '{}',
  key_concepts TEXT[] NOT NULL DEFAULT '{}',
  exam_notes TEXT,
  simplified_explanation TEXT,
  subject TEXT,
  grade_level TEXT,
  language TEXT NOT NULL DEFAULT 'ro',
  is_public BOOLEAN NOT NULL DEFAULT false,
  view_count INTEGER NOT NULL DEFAULT 0,
  export_count INTEGER NOT NULL DEFAULT 0,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- FLASHCARD DECKS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.flashcard_decks (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
  generation_id UUID REFERENCES public.ai_generations(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  subject TEXT,
  grade_level TEXT,
  card_count INTEGER NOT NULL DEFAULT 0,
  studied_count INTEGER NOT NULL DEFAULT 0,
  mastered_count INTEGER NOT NULL DEFAULT 0,
  is_public BOOLEAN NOT NULL DEFAULT false,
  tags TEXT[] DEFAULT '{}',
  cover_color TEXT DEFAULT '#2563EB',
  last_studied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- FLASHCARDS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.flashcards (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  deck_id UUID REFERENCES public.flashcard_decks(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
  front TEXT NOT NULL,
  back TEXT NOT NULL,
  hint TEXT,
  example TEXT,
  difficulty difficulty_level NOT NULL DEFAULT 'medium',
  -- Spaced repetition fields
  ease_factor FLOAT NOT NULL DEFAULT 2.5,
  interval_days INTEGER NOT NULL DEFAULT 1,
  repetitions INTEGER NOT NULL DEFAULT 0,
  next_review_date DATE DEFAULT CURRENT_DATE,
  last_reviewed_at TIMESTAMPTZ,
  -- Study state
  is_mastered BOOLEAN NOT NULL DEFAULT false,
  times_correct INTEGER NOT NULL DEFAULT 0,
  times_incorrect INTEGER NOT NULL DEFAULT 0,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- QUIZZES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.quizzes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
  generation_id UUID REFERENCES public.ai_generations(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  subject TEXT,
  grade_level TEXT,
  quiz_type quiz_type NOT NULL DEFAULT 'multiple_choice',
  difficulty difficulty_level NOT NULL DEFAULT 'medium',
  question_count INTEGER NOT NULL DEFAULT 0,
  time_limit_minutes INTEGER,
  is_public BOOLEAN NOT NULL DEFAULT false,
  is_timed BOOLEAN NOT NULL DEFAULT false,
  tags TEXT[] DEFAULT '{}',
  attempt_count INTEGER NOT NULL DEFAULT 0,
  avg_score FLOAT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- QUIZ QUESTIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE NOT NULL,
  question TEXT NOT NULL,
  question_type quiz_type NOT NULL DEFAULT 'multiple_choice',
  options JSONB,
  correct_answer TEXT NOT NULL,
  explanation TEXT,
  points INTEGER NOT NULL DEFAULT 1,
  difficulty difficulty_level NOT NULL DEFAULT 'medium',
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- QUIZ ATTEMPTS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  quiz_id UUID REFERENCES public.quizzes(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
  answers JSONB NOT NULL DEFAULT '{}',
  score FLOAT NOT NULL DEFAULT 0,
  score_percentage FLOAT NOT NULL DEFAULT 0,
  time_taken_seconds INTEGER,
  completed_at TIMESTAMPTZ,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- MOCK EXAMS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.mock_exams (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
  generation_id UUID REFERENCES public.ai_generations(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  exam_level exam_level NOT NULL DEFAULT 'bac',
  year INTEGER,
  instructions TEXT,
  question_count INTEGER NOT NULL DEFAULT 0,
  total_points INTEGER NOT NULL DEFAULT 100,
  time_limit_minutes INTEGER NOT NULL DEFAULT 180,
  is_public BOOLEAN NOT NULL DEFAULT false,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  avg_score FLOAT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- MOCK EXAM QUESTIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.mock_exam_questions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  exam_id UUID REFERENCES public.mock_exams(id) ON DELETE CASCADE NOT NULL,
  question TEXT NOT NULL,
  question_type TEXT NOT NULL DEFAULT 'multiple_choice',
  options JSONB,
  correct_answer TEXT NOT NULL,
  explanation TEXT,
  points INTEGER NOT NULL DEFAULT 1,
  section TEXT,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- MOCK EXAM ATTEMPTS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.mock_exam_attempts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  exam_id UUID REFERENCES public.mock_exams(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
  answers JSONB NOT NULL DEFAULT '{}',
  score FLOAT NOT NULL DEFAULT 0,
  score_percentage FLOAT NOT NULL DEFAULT 0,
  grade TEXT,
  time_taken_seconds INTEGER,
  completed_at TIMESTAMPTZ,
  is_completed BOOLEAN NOT NULL DEFAULT false,
  feedback TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- AI TUTOR CONVERSATIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.tutor_conversations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL DEFAULT 'Conversație nouă',
  subject TEXT,
  messages JSONB NOT NULL DEFAULT '[]',
  message_count INTEGER NOT NULL DEFAULT 0,
  last_message_at TIMESTAMPTZ DEFAULT NOW(),
  is_archived BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- STUDY SESSIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.study_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
  study_mode study_mode NOT NULL DEFAULT 'fast',
  subject TEXT,
  duration_minutes INTEGER NOT NULL DEFAULT 0,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  documents_studied INTEGER NOT NULL DEFAULT 0,
  flashcards_reviewed INTEGER NOT NULL DEFAULT 0,
  quizzes_completed INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  is_completed BOOLEAN NOT NULL DEFAULT false
);

-- ============================================================
-- ACHIEVEMENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  title_ro TEXT NOT NULL,
  description_ro TEXT NOT NULL,
  icon TEXT NOT NULL,
  category achievement_category NOT NULL,
  xp_reward INTEGER NOT NULL DEFAULT 0,
  badge_color TEXT DEFAULT '#2563EB',
  requirement_type TEXT NOT NULL,
  requirement_value INTEGER NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- USER ACHIEVEMENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.user_achievements (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
  achievement_id UUID REFERENCES public.achievements(id) ON DELETE CASCADE NOT NULL,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, achievement_id)
);

-- ============================================================
-- SEO PAGES
-- ============================================================

CREATE TABLE IF NOT EXISTS public.seo_pages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  meta_description TEXT,
  h1 TEXT NOT NULL,
  category TEXT NOT NULL,
  subject TEXT,
  content TEXT NOT NULL,
  ai_summary TEXT,
  key_concepts TEXT[] DEFAULT '{}',
  faq JSONB DEFAULT '[]',
  related_pages TEXT[] DEFAULT '{}',
  schema_markup JSONB DEFAULT '{}',
  canonical_url TEXT,
  og_title TEXT,
  og_description TEXT,
  og_image TEXT,
  keywords TEXT[] DEFAULT '{}',
  view_count INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  is_ai_generated BOOLEAN NOT NULL DEFAULT false,
  author TEXT DEFAULT 'EduPro AI',
  reading_time_minutes INTEGER DEFAULT 5,
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ANALYTICS EVENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
  session_id TEXT,
  event_name TEXT NOT NULL,
  event_category TEXT NOT NULL,
  properties JSONB DEFAULT '{}',
  page_url TEXT,
  referrer TEXT,
  user_agent TEXT,
  ip_address INET,
  country TEXT,
  device_type TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- LEADERBOARD (materialized view cache)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.leaderboard_cache (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  xp_points INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  current_streak INTEGER NOT NULL DEFAULT 0,
  rank INTEGER,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- INDEXES
-- ============================================================

-- User profiles
CREATE INDEX idx_user_profiles_email ON public.user_profiles(email);
CREATE INDEX idx_user_profiles_subscription ON public.user_profiles(subscription_plan);
CREATE INDEX idx_user_profiles_stripe_customer ON public.user_profiles(stripe_customer_id);

-- Documents
CREATE INDEX idx_documents_user ON public.uploaded_documents(user_id);
CREATE INDEX idx_documents_created ON public.uploaded_documents(created_at DESC);
CREATE INDEX idx_documents_subject ON public.uploaded_documents(subject);

-- AI generations
CREATE INDEX idx_generations_user ON public.ai_generations(user_id);
CREATE INDEX idx_generations_type ON public.ai_generations(generation_type);
CREATE INDEX idx_generations_created ON public.ai_generations(created_at DESC);

-- Summaries
CREATE INDEX idx_summaries_user ON public.summaries(user_id);
CREATE INDEX idx_summaries_subject ON public.summaries(subject);
CREATE INDEX idx_summaries_public ON public.summaries(is_public) WHERE is_public = true;

-- Flashcards
CREATE INDEX idx_flashcard_decks_user ON public.flashcard_decks(user_id);
CREATE INDEX idx_flashcards_deck ON public.flashcards(deck_id);
CREATE INDEX idx_flashcards_review ON public.flashcards(next_review_date) WHERE is_mastered = false;

-- Quizzes
CREATE INDEX idx_quizzes_user ON public.quizzes(user_id);
CREATE INDEX idx_quizzes_subject ON public.quizzes(subject);
CREATE INDEX idx_quiz_attempts_user ON public.quiz_attempts(user_id);

-- Mock exams
CREATE INDEX idx_mock_exams_user ON public.mock_exams(user_id);
CREATE INDEX idx_mock_exams_subject ON public.mock_exams(subject);
CREATE INDEX idx_mock_exams_level ON public.mock_exams(exam_level);

-- Study sessions
CREATE INDEX idx_study_sessions_user ON public.study_sessions(user_id);
CREATE INDEX idx_study_sessions_date ON public.study_sessions(started_at DESC);

-- SEO pages
CREATE INDEX idx_seo_pages_slug ON public.seo_pages(slug);
CREATE INDEX idx_seo_pages_category ON public.seo_pages(category);
CREATE INDEX idx_seo_pages_subject ON public.seo_pages(subject);
CREATE INDEX idx_seo_pages_published ON public.seo_pages(is_published) WHERE is_published = true;
CREATE INDEX idx_seo_pages_title_trgm ON public.seo_pages USING gin(title gin_trgm_ops);

-- Analytics
CREATE INDEX idx_analytics_user ON public.analytics_events(user_id);
CREATE INDEX idx_analytics_event ON public.analytics_events(event_name);
CREATE INDEX idx_analytics_created ON public.analytics_events(created_at DESC);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploaded_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.summaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcard_decks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_exam_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_exam_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tutor_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- User profiles policies
CREATE POLICY "Users can view own profile" ON public.user_profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.user_profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all profiles" ON public.user_profiles
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_admin = true)
  );

-- Documents policies
CREATE POLICY "Users can manage own documents" ON public.uploaded_documents
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Public documents visible to all" ON public.uploaded_documents
  FOR SELECT USING (is_public = true);

-- AI generations policies
CREATE POLICY "Users can manage own generations" ON public.ai_generations
  FOR ALL USING (auth.uid() = user_id);

-- Summaries policies
CREATE POLICY "Users can manage own summaries" ON public.summaries
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Public summaries visible to all" ON public.summaries
  FOR SELECT USING (is_public = true);

-- Flashcard decks policies
CREATE POLICY "Users can manage own decks" ON public.flashcard_decks
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Public decks visible to all" ON public.flashcard_decks
  FOR SELECT USING (is_public = true);

-- Flashcards policies
CREATE POLICY "Users can manage own flashcards" ON public.flashcards
  FOR ALL USING (auth.uid() = user_id);

-- Quizzes policies
CREATE POLICY "Users can manage own quizzes" ON public.quizzes
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Public quizzes visible to all" ON public.quizzes
  FOR SELECT USING (is_public = true);

-- Quiz questions policies
CREATE POLICY "Quiz questions follow quiz permissions" ON public.quiz_questions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.quizzes q
      WHERE q.id = quiz_id AND (q.user_id = auth.uid() OR q.is_public = true)
    )
  );
CREATE POLICY "Users can manage own quiz questions" ON public.quiz_questions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.quizzes q
      WHERE q.id = quiz_id AND q.user_id = auth.uid()
    )
  );

-- Quiz attempts policies
CREATE POLICY "Users can manage own quiz attempts" ON public.quiz_attempts
  FOR ALL USING (auth.uid() = user_id);

-- Mock exams policies
CREATE POLICY "Users can manage own mock exams" ON public.mock_exams
  FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Public exams visible to all" ON public.mock_exams
  FOR SELECT USING (is_public = true);

-- Mock exam questions policies
CREATE POLICY "Exam questions follow exam permissions" ON public.mock_exam_questions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.mock_exams e
      WHERE e.id = exam_id AND (e.user_id = auth.uid() OR e.is_public = true)
    )
  );
CREATE POLICY "Users can manage own exam questions" ON public.mock_exam_questions
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.mock_exams e
      WHERE e.id = exam_id AND e.user_id = auth.uid()
    )
  );

-- Mock exam attempts policies
CREATE POLICY "Users can manage own exam attempts" ON public.mock_exam_attempts
  FOR ALL USING (auth.uid() = user_id);

-- Tutor conversations policies
CREATE POLICY "Users can manage own conversations" ON public.tutor_conversations
  FOR ALL USING (auth.uid() = user_id);

-- Study sessions policies
CREATE POLICY "Users can manage own study sessions" ON public.study_sessions
  FOR ALL USING (auth.uid() = user_id);

-- User achievements policies
CREATE POLICY "Users can view own achievements" ON public.user_achievements
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "System can insert achievements" ON public.user_achievements
  FOR INSERT WITH CHECK (true);

-- Analytics policies
CREATE POLICY "Users can insert own events" ON public.analytics_events
  FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);
CREATE POLICY "Admins can view all analytics" ON public.analytics_events
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_admin = true)
  );

-- Achievements are public read
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read achievements" ON public.achievements
  FOR SELECT USING (true);

-- Leaderboard is public
ALTER TABLE public.leaderboard_cache ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view leaderboard" ON public.leaderboard_cache
  FOR SELECT USING (true);

-- Subscriptions
CREATE POLICY "Users can view own subscriptions" ON public.subscriptions
  FOR SELECT USING (auth.uid() = user_id);

-- SEO pages are public
ALTER TABLE public.seo_pages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view published SEO pages" ON public.seo_pages
  FOR SELECT USING (is_published = true);
CREATE POLICY "Admins can manage SEO pages" ON public.seo_pages
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.user_profiles WHERE id = auth.uid() AND is_admin = true)
  );

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-create user profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_documents_updated_at
  BEFORE UPDATE ON public.uploaded_documents
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_summaries_updated_at
  BEFORE UPDATE ON public.summaries
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_flashcard_decks_updated_at
  BEFORE UPDATE ON public.flashcard_decks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_quizzes_updated_at
  BEFORE UPDATE ON public.quizzes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_mock_exams_updated_at
  BEFORE UPDATE ON public.mock_exams
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- Update flashcard deck count
CREATE OR REPLACE FUNCTION public.update_deck_card_count()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.flashcard_decks SET card_count = card_count + 1 WHERE id = NEW.deck_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.flashcard_decks SET card_count = GREATEST(card_count - 1, 0) WHERE id = OLD.deck_id;
  END IF;
  RETURN NULL;
END;
$$;

CREATE TRIGGER update_deck_count
  AFTER INSERT OR DELETE ON public.flashcards
  FOR EACH ROW EXECUTE FUNCTION public.update_deck_card_count();

-- Update user XP and level
CREATE OR REPLACE FUNCTION public.update_user_xp(p_user_id UUID, p_xp INTEGER)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_total_xp INTEGER;
  v_new_level INTEGER;
BEGIN
  UPDATE public.user_profiles
  SET xp_points = xp_points + p_xp
  WHERE id = p_user_id
  RETURNING xp_points INTO v_total_xp;

  -- Calculate level (every 100 XP = 1 level, exponential growth)
  v_new_level := FLOOR(SQRT(v_total_xp / 50.0)) + 1;
  v_new_level := LEAST(v_new_level, 100);

  UPDATE public.user_profiles SET level = v_new_level WHERE id = p_user_id;
END;
$$;

-- Update daily streak
CREATE OR REPLACE FUNCTION public.update_study_streak(p_user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_last_date DATE;
  v_today DATE := CURRENT_DATE;
BEGIN
  SELECT last_activity_date INTO v_last_date
  FROM public.user_profiles WHERE id = p_user_id;

  IF v_last_date IS NULL OR v_last_date < v_today - INTERVAL '1 day' THEN
    -- Streak broken or first time
    UPDATE public.user_profiles
    SET current_streak = 1,
        last_activity_date = v_today
    WHERE id = p_user_id;
  ELSIF v_last_date = v_today - INTERVAL '1 day' THEN
    -- Continue streak
    UPDATE public.user_profiles
    SET current_streak = current_streak + 1,
        longest_streak = GREATEST(longest_streak, current_streak + 1),
        last_activity_date = v_today
    WHERE id = p_user_id;
  END IF;
  -- If v_last_date = v_today, do nothing (already logged today)
END;
$$;

-- Update AI generation counter
CREATE OR REPLACE FUNCTION public.increment_ai_usage(p_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_used INTEGER;
  v_limit INTEGER;
BEGIN
  SELECT ai_generations_used, ai_generations_limit
  INTO v_used, v_limit
  FROM public.user_profiles WHERE id = p_user_id;

  IF v_used >= v_limit THEN
    RETURN FALSE;
  END IF;

  UPDATE public.user_profiles
  SET ai_generations_used = ai_generations_used + 1
  WHERE id = p_user_id;

  RETURN TRUE;
END;
$$;

-- ============================================================
-- SEED DATA: Achievements
-- ============================================================

INSERT INTO public.achievements (name, title_ro, description_ro, icon, category, xp_reward, badge_color, requirement_type, requirement_value) VALUES
  ('first_summary', 'Primul Rezumat', 'Ai generat primul tău rezumat AI', '📝', 'study', 50, '#2563EB', 'summaries_count', 1),
  ('first_quiz', 'Primul Quiz', 'Ai completat primul tău quiz', '🧠', 'quiz', 50, '#7C3AED', 'quizzes_completed', 1),
  ('first_flashcards', 'Primele Flashcards', 'Ai creat primul set de flashcards', '🃏', 'study', 50, '#06B6D4', 'flashcard_decks', 1),
  ('streak_3', 'Începător Dedicat', '3 zile consecutive de studiu', '🔥', 'streak', 100, '#F59E0B', 'streak_days', 3),
  ('streak_7', 'O Săptămână Solidă', '7 zile consecutive de studiu', '🔥', 'streak', 250, '#EF4444', 'streak_days', 7),
  ('streak_30', 'Maestrul Streakului', '30 zile consecutive de studiu', '💎', 'streak', 1000, '#8B5CF6', 'streak_days', 30),
  ('quiz_perfect', 'Perfecționist', 'Scor perfect la un quiz', '⭐', 'quiz', 150, '#F59E0B', 'perfect_quiz', 1),
  ('summaries_10', 'Rezumator Activ', '10 rezumate generate', '📚', 'study', 200, '#2563EB', 'summaries_count', 10),
  ('summaries_50', 'Expert în Rezumate', '50 de rezumate generate', '🎓', 'study', 500, '#7C3AED', 'summaries_count', 50),
  ('study_60min', 'O Oră de Studiu', 'Ai studiat 60 minute total', '⏱️', 'study', 100, '#06B6D4', 'study_minutes', 60),
  ('study_1000min', 'Studentul Dedicat', '1000 minute de studiu total', '🏆', 'study', 1000, '#F59E0B', 'study_minutes', 1000),
  ('bac_ready', 'Pregătit pentru BAC', 'Ai completat 5 examene mock BAC', '🎯', 'milestone', 500, '#EF4444', 'mock_exams_bac', 5),
  ('level_5', 'Nivel 5 Atins', 'Ai ajuns la nivelul 5', '⚡', 'milestone', 200, '#8B5CF6', 'level', 5),
  ('level_10', 'Nivel 10 Atins', 'Ai ajuns la nivelul 10', '💫', 'milestone', 500, '#2563EB', 'level', 10),
  ('level_25', 'Expert EduPro', 'Ai ajuns la nivelul 25', '👑', 'milestone', 2000, '#F59E0B', 'level', 25)
ON CONFLICT (name) DO NOTHING;

-- ============================================================
-- SEED DATA: Sample SEO Pages
-- ============================================================

INSERT INTO public.seo_pages (slug, title, meta_description, h1, category, subject, content, keywords, is_published) VALUES
  (
    'rezumat-ion-liviu-rebreanu',
    'Rezumat Ion de Liviu Rebreanu - Complet și Detaliat | EduPro',
    'Rezumat complet al romanului Ion de Liviu Rebreanu. Personaje, teme, idei principale și analiză literară pentru BAC și liceu.',
    'Rezumat Ion - Liviu Rebreanu',
    'rezumate',
    'Limba și Literatura Română',
    'Ion este un roman al lui Liviu Rebreanu, publicat în 1920, considerat primul roman modern din literatura română...',
    ARRAY['rezumat ion', 'ion rebreanu', 'roman ion', 'bac romana', 'liviu rebreanu'],
    true
  ),
  (
    'rezumat-morometii',
    'Rezumat Moromeții de Marin Preda | EduPro',
    'Rezumat detaliat al romanului Moromeții de Marin Preda. Personaje principale, teme și analiză pentru BAC.',
    'Rezumat Moromeții - Marin Preda',
    'rezumate',
    'Limba și Literatura Română',
    'Moromeții este un roman scris de Marin Preda, publicat în două volume (1955 și 1967)...',
    ARRAY['rezumat morometii', 'marin preda', 'morometii roman', 'bac romana'],
    true
  ),
  (
    'formule-matematica-bac',
    'Formule Matematică BAC 2026 - Toate Formulele | EduPro',
    'Toate formulele de matematică pentru BAC 2026. Algebră, geometrie, analiză matematică. Descarcă fișa de formule.',
    'Formule Matematică BAC 2026',
    'formule',
    'Matematică',
    'Formulele esențiale de matematică pentru Bacalaureatul 2026 includ: algebră, trigonometrie, analiză...',
    ARRAY['formule matematica bac', 'bac matematica 2026', 'formule bac', 'matematica liceu'],
    true
  ),
  (
    'grile-admitere-medicina',
    'Grile Admitere Medicină 2026 - Biologie și Chimie | EduPro',
    'Grile și teste pentru admitere la facultatea de medicină. Biologie și chimie cu răspunsuri explicate.',
    'Grile Admitere Medicină 2026',
    'grile',
    'Biologie',
    'Pregătește-te pentru admiterea la medicină cu grilele noastre actualizate pentru 2026...',
    ARRAY['grile admitere medicina', 'admitere medicina 2026', 'biologie admitere', 'chimie admitere'],
    true
  )
ON CONFLICT (slug) DO NOTHING;
