import OpenAI from 'openai'

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const DEFAULT_MODEL = 'gpt-4o-mini'

// ---------------------------------------------------------------------------
// generateSummary
// ---------------------------------------------------------------------------
export async function generateSummary(
  text: string,
  language: string = 'română'
): Promise<{
  summary: string
  keyIdeas: string[]
  concepts: string[]
  examNotes: string
}> {
  const response = await openai.chat.completions.create({
    model: DEFAULT_MODEL,
    messages: [
      {
        role: 'system',
        content: `Ești un asistent educațional expert pentru elevi și studenți din România.
Sarcina ta este să creezi rezumate clare, structurate și ușor de înțeles din textele furnizate.
Răspunde întotdeauna în ${language}.
Răspunde EXCLUSIV cu un obiect JSON valid, fără text suplimentar, cu structura:
{
  "summary": "rezumatul complet al textului",
  "keyIdeas": ["idee cheie 1", "idee cheie 2", ...],
  "concepts": ["concept important 1", "concept important 2", ...],
  "examNotes": "note și sfaturi pentru examen bazate pe acest text"
}`,
      },
      {
        role: 'user',
        content: `Creează un rezumat detaliat pentru următorul text:\n\n${text}`,
      },
    ],
    temperature: 0.3,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0]?.message?.content
  if (!content) {
    throw new Error('Nu s-a putut genera rezumatul. Te rugăm să încerci din nou.')
  }

  const parsed = JSON.parse(content) as {
    summary: string
    keyIdeas: string[]
    concepts: string[]
    examNotes: string
  }

  return {
    summary: parsed.summary ?? '',
    keyIdeas: Array.isArray(parsed.keyIdeas) ? parsed.keyIdeas : [],
    concepts: Array.isArray(parsed.concepts) ? parsed.concepts : [],
    examNotes: parsed.examNotes ?? '',
  }
}

// ---------------------------------------------------------------------------
// generateFlashcards
// ---------------------------------------------------------------------------
export async function generateFlashcards(
  text: string,
  count: number = 10
): Promise<Array<{ front: string; back: string }>> {
  const response = await openai.chat.completions.create({
    model: DEFAULT_MODEL,
    messages: [
      {
        role: 'system',
        content: `Ești un profesor expert în crearea materialelor de studiu pentru elevi din România.
Creează flashcard-uri educaționale eficiente bazate pe metoda Leitner.
Fiecare flashcard trebuie să aibă:
- "front": o întrebare clară sau un termen de memorat
- "back": răspunsul complet sau definiția
Răspunde EXCLUSIV cu un array JSON valid, fără text suplimentar, cu structura:
[{ "front": "întrebare/termen", "back": "răspuns/definiție" }]`,
      },
      {
        role: 'user',
        content: `Generează exact ${count} flashcard-uri din următorul text:\n\n${text}`,
      },
    ],
    temperature: 0.4,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0]?.message?.content
  if (!content) {
    throw new Error('Nu s-au putut genera flashcard-urile. Te rugăm să încerci din nou.')
  }

  // The model wraps the array in a JSON object due to response_format
  let parsed: unknown = JSON.parse(content)
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const obj = parsed as Record<string, unknown>
    const firstArray = Object.values(obj).find((v) => Array.isArray(v))
    if (firstArray) {
      parsed = firstArray
    }
  }

  if (!Array.isArray(parsed)) {
    throw new Error('Format invalid primit de la AI. Te rugăm să încerci din nou.')
  }

  return (parsed as Array<{ front: string; back: string }>)
    .slice(0, count)
    .map((card) => ({
      front: String(card.front ?? ''),
      back: String(card.back ?? ''),
    }))
}

// ---------------------------------------------------------------------------
// generateQuiz
// ---------------------------------------------------------------------------
export async function generateQuiz(
  text: string,
  count: number = 5,
  type: 'multiple_choice' | 'true_false' | 'fill_blank' = 'multiple_choice'
): Promise<
  Array<{
    question: string
    options?: string[]
    correctAnswer: string
    explanation: string
  }>
> {
  const typeDescriptions: Record<typeof type, string> = {
    multiple_choice: 'grilă cu 4 variante de răspuns (A, B, C, D), dintre care una corectă',
    true_false: 'adevărat/fals - "Adevărat" sau "Fals" ca răspuns corect',
    fill_blank: 'completare cu spațiu liber - răspunsul corect este cuvântul/expresia lipsă',
  }

  const optionsInstruction =
    type === 'multiple_choice'
      ? '"options": ["varianta A", "varianta B", "varianta C", "varianta D"],'
      : type === 'true_false'
        ? '"options": ["Adevărat", "Fals"],'
        : ''

  const response = await openai.chat.completions.create({
    model: DEFAULT_MODEL,
    messages: [
      {
        role: 'system',
        content: `Ești un profesor expert în evaluare educațională pentru sistemul de învățământ românesc.
Creează întrebări de tip ${typeDescriptions[type]}.
Răspunde EXCLUSIV cu un obiect JSON valid cu cheia "questions", fără text suplimentar:
{
  "questions": [
    {
      "question": "textul întrebării",
      ${optionsInstruction}
      "correctAnswer": "răspunsul corect",
      "explanation": "explicație detaliată a răspunsului corect"
    }
  ]
}`,
      },
      {
        role: 'user',
        content: `Generează exact ${count} întrebări de tip "${type}" din următorul text:\n\n${text}`,
      },
    ],
    temperature: 0.5,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0]?.message?.content
  if (!content) {
    throw new Error('Nu s-au putut genera întrebările. Te rugăm să încerci din nou.')
  }

  const parsed = JSON.parse(content) as {
    questions: Array<{
      question: string
      options?: string[]
      correctAnswer: string
      explanation: string
    }>
  }

  const questions = Array.isArray(parsed.questions) ? parsed.questions : []

  return questions.slice(0, count).map((q) => ({
    question: String(q.question ?? ''),
    ...(q.options ? { options: q.options.map(String) } : {}),
    correctAnswer: String(q.correctAnswer ?? ''),
    explanation: String(q.explanation ?? ''),
  }))
}

// ---------------------------------------------------------------------------
// generateMockExam
// ---------------------------------------------------------------------------
export async function generateMockExam(
  subject: string,
  level: 'bac' | 'university',
  questionCount: number = 20
): Promise<{
  title: string
  instructions: string
  questions: Array<{
    question: string
    options: string[]
    correctAnswer: string
    points: number
  }>
}> {
  const levelLabel = level === 'bac' ? 'Bacalaureat' : 'Admitere la universitate'
  const pointsPerQuestion = Math.floor(90 / questionCount)

  const response = await openai.chat.completions.create({
    model: DEFAULT_MODEL,
    messages: [
      {
        role: 'system',
        content: `Ești un profesor experimentat în pregătirea elevilor pentru examenele naționale din România.
Creează simulări de examen realiste și relevante pentru ${levelLabel} la materia ${subject}.
Întrebările trebuie să respecte structura și dificultatea examenelor naționale românești.
Răspunde EXCLUSIV cu un obiect JSON valid, fără text suplimentar:
{
  "title": "titlul simulării",
  "instructions": "instrucțiuni complete pentru candidat",
  "questions": [
    {
      "question": "textul întrebării",
      "options": ["A) varianta 1", "B) varianta 2", "C) varianta 3", "D) varianta 4"],
      "correctAnswer": "litera variantei corecte, ex: A",
      "points": ${pointsPerQuestion}
    }
  ]
}`,
      },
      {
        role: 'user',
        content: `Generează o simulare de examen cu exact ${questionCount} întrebări grilă pentru ${levelLabel} la materia ${subject}.
Asigură-te că întrebările acoperă diverse capitole din programa școlară românească.`,
      },
    ],
    temperature: 0.6,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0]?.message?.content
  if (!content) {
    throw new Error('Nu s-a putut genera simularea. Te rugăm să încerci din nou.')
  }

  const parsed = JSON.parse(content) as {
    title: string
    instructions: string
    questions: Array<{
      question: string
      options: string[]
      correctAnswer: string
      points: number
    }>
  }

  return {
    title: parsed.title ?? `Simulare ${levelLabel} - ${subject}`,
    instructions: parsed.instructions ?? 'Citiți cu atenție fiecare întrebare înainte de a răspunde.',
    questions: Array.isArray(parsed.questions)
      ? parsed.questions.slice(0, questionCount).map((q) => ({
          question: String(q.question ?? ''),
          options: Array.isArray(q.options) ? q.options.map(String) : [],
          correctAnswer: String(q.correctAnswer ?? ''),
          points: typeof q.points === 'number' ? q.points : pointsPerQuestion,
        }))
      : [],
  }
}

// ---------------------------------------------------------------------------
// chatWithTutor
// ---------------------------------------------------------------------------
export async function chatWithTutor(
  messages: Array<{ role: string; content: string }>,
  context?: string
): Promise<string> {
  const systemPrompt = `Ești EduPro Tutor, un asistent educațional inteligent pentru elevi și studenți din România.
Rolul tău este să explici concepte dificile într-un mod clar și accesibil, adaptate sistemului de învățământ românesc.
Oferi explicații pas cu pas, exemple concrete și sfaturi practice pentru examene.
Ești răbdător, încurajator și mereu dispus să explici din nou dacă elevul nu a înțeles.
Răspunzi întotdeauna în limba română, folosind terminologia corectă din programa școlară românească.
${context ? `\nContext suplimentar despre materialul studiat:\n${context}` : ''}`

  const response = await openai.chat.completions.create({
    model: DEFAULT_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages.map((m) => ({
        role: m.role as 'user' | 'assistant' | 'system',
        content: m.content,
      })),
    ],
    temperature: 0.7,
    max_tokens: 1024,
  })

  const content = response.choices[0]?.message?.content
  if (!content) {
    throw new Error('Tutorul nu a putut răspunde. Te rugăm să încerci din nou.')
  }

  return content
}
