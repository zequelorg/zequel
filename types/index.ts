export interface Profile {
  id: string
  display_name: string | null
  username: string | null
  full_name: string | null
  avatar_url: string | null
  created_at: string
}

export type DocumentStatus = 'processing' | 'parsed' | 'error'

export interface Document {
  id: string
  user_id: string
  title: string
  file_name: string
  file_path: string
  file_size: number
  page_count: number
  status: DocumentStatus
  extracted_text?: string | null
  created_at: string
  updated_at: string
}

export interface UserPreferences {
  id: string
  user_id: string
  theme: 'light' | 'dark'
  language?: string | null
  default_output_format: string
  auto_citation: boolean
  // Personalization / memory settings
  reference_saved_memories: boolean
  reference_chat_history: boolean
  nickname: string | null
  occupation: string | null
  about_you: string | null
}

export interface Memory {
  id: string
  user_id: string
  content: string
  source: 'ai' | 'user'
  created_at: string
}

export type BugReportStatus = 'open' | 'in_progress' | 'resolved' | 'closed'

export interface BugReport {
  id: string
  user_id: string
  user_email: string
  user_name: string | null
  subject: string
  description: string
  status: BugReportStatus
  page_url: string | null
  user_agent: string | null
  created_at: string
  updated_at: string
}

// ─── Classroom Mode ─────────────────────────────────────────────────────────
//
// Classroom Mode is an AI teaching workspace. Instead of chatting, the student
// attends an interactive AI lecture driven by their uploaded materials. The AI
// acts as the instructor, teaching a lesson section by section while keeping a
// structured whiteboard in sync.
//
// v1 keeps all classroom state client-side (Zustand). The type shapes below are
// deliberately close to what future persistence tables would store so the data
// model does not need to change when a DB is added, and so future features
// (voice, collaboration, live sessions, recordings) can attach without a
// redesign.

// The four fixed teaching zones rendered on the whiteboard. This structure
// stays consistent across every lesson.
export interface WhiteboardContent {
  // Top zone — the topic being taught right now.
  title: string
  // Left zone — the main explanation prose.
  explanation: string
  // Right zone — the key points / takeaways.
  keyPoints: string[]
  // Bottom zone — worked examples, diagrams described in text, equations, etc.
  examples: string[]
  // Optional LaTeX equations rendered in the bottom zone.
  equations?: string[]
}

// ── Autonomous lecture (Classroom Director) ─────────────────────────────────
//
// A lecture is delivered as an ordered list of small "segments". Each segment
// is one beat of the lecture: a short thing the instructor SAYS out loud, paired
// with the incremental change it makes to the whiteboard (a delta). The Director
// plays segments one at a time — writing the board delta, then speaking — so the
// board fills gradually in sync with the voice, exactly like a real lecturer.

// An incremental change applied to the whiteboard for a single segment. Fields
// are additive: text is appended / bullets are pushed onto the existing board.
export interface WhiteboardDelta {
  // Sets the topic title (normally only on the first segment of a topic).
  title?: string
  // A new paragraph appended to the running explanation.
  explanation?: string
  // Key point bullet(s) added to the right zone.
  keyPoints?: string[]
  // Worked example(s) added to the bottom zone.
  examples?: string[]
  // LaTeX equation(s) added to the bottom zone.
  equations?: string[]
}

// One beat of an autonomous lecture.
export interface LectureSegment {
  // What the instructor says aloud for this beat (spoken lecturer voice).
  say: string
  // How the board changes as this beat is delivered (optional).
  board?: WhiteboardDelta
}

export type LessonTopicStatus = 'pending' | 'active' | 'completed'

// A single teachable section within a lesson outline.
export interface LessonTopic {
  id: string
  title: string
  // One-line summary shown in the outline before teaching.
  summary: string
  status: LessonTopicStatus
  // Populated the first time the AI teaches this topic; reused on "repeat".
  whiteboard?: WhiteboardContent | null
}

// A lesson is generated from one or more uploaded materials (documents).
export interface Lesson {
  id: string
  title: string
  // The uploaded documents this lesson was generated from.
  source_document_ids: string[]
  source_document_titles: string[]
  // Short description of what the lesson covers.
  description: string
  outline: LessonTopic[]
  created_at: string
}

// Chat is a lecturer <-> student conversation, distinct from the study chat.
export type ClassroomMessageRole = 'student' | 'instructor' | 'system'

export interface ClassroomMessage {
  id: string
  role: ClassroomMessageRole
  content: string
  created_at: string
  // The topic index this message relates to (for future transcript scrubbing).
  topic_index?: number
}

export type ClassroomSessionStatus =
  | 'idle' // no lesson loaded
  | 'analyzing' // AI is reading materials / building the outline
  | 'outline' // outline ready, awaiting student to begin the class
  | 'teaching' // actively lecturing (Director is playing segments)
  | 'awaiting_question' // student interrupted; lecture paused for their question
  | 'responding' // instructor is answering the student's question
  | 'paused' // lesson paused by the student
  | 'ended' // session finished

// A teaching session over a lesson. Stored in Session History.
export interface ClassroomSession {
  id: string
  lesson_id: string
  lesson_title: string
  status: ClassroomSessionStatus
  current_topic_index: number
  started_at: string
  ended_at: string | null
}

// ── Generated artifacts ──────────────────────────────────────────────────────

export interface GeneratedNote {
  id: string
  lesson_id: string
  lesson_title: string
  content: string // markdown
  created_at: string
}

export interface Flashcard {
  id: string
  front: string
  back: string
}

export interface FlashcardDeck {
  id: string
  lesson_id: string
  lesson_title: string
  cards: Flashcard[]
  created_at: string
}

export interface QuizQuestion {
  id: string
  question: string
  options: string[]
  // Index into `options` of the correct answer.
  answer_index: number
  explanation: string
}

export interface Quiz {
  id: string
  lesson_id: string
  lesson_title: string
  questions: QuizQuestion[]
  created_at: string
}

// Instructor toolbar actions (teaching controls).
export type ClassroomControlId =
  | 'start'
  | 'pause'
  | 'resume'
  | 'previous'
  | 'next'
  | 'repeat'
  | 'summary'
  | 'quiz'
  | 'flashcards'

// Student interaction controls.
export type StudentActionId =
  | 'ask_question'
  | 'raise_hand'
  | 'slow_down'
  | 'repeat_explanation'
  | 'another_example'
  | 'skip_topic'
  | 'end_session'

// Which section of the Classroom left sidebar is active.
export type ClassroomSidebarSection =
  | 'lessons'
  | 'materials'
  | 'history'
  | 'notes'
  | 'flashcards'
  | 'quizzes'

// Placeholder voice settings — voice generation is NOT implemented yet, but the
// UI and state are wired so a real voice lecturer can be added without redesign.
export interface ClassroomVoiceSettings {
  muted: boolean
  // Playback speed multiplier (0.5–2). Placeholder only.
  speed: number
  // Whether the (future) narration is "playing". Drives the speaker indicator.
  playing: boolean
  // Output volume (0–100). Placeholder only.
  volume: number
  // Whether the student microphone is "listening". Placeholder — real audio
  // capture / interruption handling is added later.
  micActive: boolean
}
