export interface Settings {
  theme: 'system' | 'dark' | 'light'
  textSize: 'normal' | 'large' | 'xlarge'
  voiceSpeed: number
  goalMinutes: number
  newPerSession: number
}

export interface UpdateInfo {
  auto: boolean
  supported: boolean
  state: 'idle' | 'checking' | 'latest' | 'downloading' | 'ready' | 'error'
  version: string
}

export type PageId = 'today' | 'ear' | 'phrases' | 'speak' | 'import' | 'deck' | 'settings'

export type Interest = 'gaming' | 'tech' | 'streaming' | 'daily'

export type GoalId = 'ear' | 'phrases' | 'speaking'

export type Difficulty = 'hard' | 'good' | 'easy'

export interface Phrase {
  id: string
  en: string
  es: string
  category: 'frecuente' | 'conector'
  interests: Interest[]
}

export interface DialogueLine {
  speaker: string
  en: string
  es: string
}

export interface ComprehensionQuestion {
  question: string
  options: string[]
  correctIndex: number
}

export interface Dialogue {
  id: string
  title: string
  interest: Interest
  durationSec: number
  lines: DialogueLine[]
  /** Diccionario palabra (minúsculas) -> traducción al español */
  dictionary: Record<string, string>
  questions: ComprehensionQuestion[]
}

export interface SavedWord {
  word: string
  translation: string
  addedAt: number
}

/** Estado de repetición espaciada de una frase (estilo SM-2 simplificado). */
export interface CardState {
  phraseId: string
  intervalDays: number
  ease: number
  dueDate: string // YYYY-MM-DD
  reviews: number
}

export interface DayProgress {
  ear: number
  phrases: number
  speaking: number
}

export interface ImportedLesson {
  id: string
  title: string
  sentences: string[]
  createdAt: number
}

export interface ShadowEntry {
  date: string
  text: string
  rating: 1 | 2 | 3
}

export const GOAL_MINUTES = 10

declare global {
  interface Window {
    electronAPI?: {
      storage: {
        get: (key: string) => Promise<string | null>
        set: (key: string, value: string) => Promise<boolean>
        remove: (key: string) => Promise<boolean>
      }
      ai: {
        mode: () => Promise<'claude' | 'gemini' | 'mock'>
        chat: (
          messages: { role: 'user' | 'assistant'; content: string }[],
          system: string,
          maxTokens?: number
        ) => Promise<{ ok: true; text: string } | { ok: false; error: string }>
      }
      local: {
        managed: () => Promise<boolean>
        setManaged: (managed: boolean) => Promise<boolean>
        status: () => Promise<{ running: boolean; models: string[] }>
        chat: (
          model: string,
          messages: { role: 'user' | 'assistant'; content: string }[],
          system: string
        ) => Promise<{ ok: true; text: string } | { ok: false; error: string }>
      }
      tts: { voices: () => Promise<string[]> }
      stt: {
        transcribe: (audio: Float32Array) => Promise<{ ok: true; text: string } | { ok: false; error: string }>
        onProgress: (callback: (percent: number) => void) => () => void
      }
      copyText: (text: string) => Promise<boolean>
      config: {
        get: () => Promise<{ hasGemini: boolean; hasClaude: boolean; geminiModel: string }>
        save: (patch: {
          geminiKey?: string
          claudeKey?: string
          geminiModel?: string
        }) => Promise<{ ok: true } | { ok: false; error: string }>
      }
      openDataFolder: () => Promise<string>
      setWindowTheme: (theme: 'light' | 'dark') => Promise<void>
      updates: {
        info: () => Promise<UpdateInfo>
        setAuto: (auto: boolean) => Promise<UpdateInfo>
        check: () => Promise<UpdateInfo>
        install: () => Promise<void>
      }
      appInfo: () => Promise<{ version: string; platform: string; dataPath: string }>
    }
  }
}
