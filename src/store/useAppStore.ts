import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { appStorage } from '../lib/storage'
import { addDays, daysBetween, todayKey } from '../lib/dates'
import { ALL_PHRASES } from '../data/mockData'
import { splitSentences } from '../lib/text'
import {
  GOAL_MINUTES,
  type CardState,
  type DayProgress,
  type Difficulty,
  type GoalId,
  type ImportedLesson,
  type Interest,
  type PageId,
  type Settings,
  type ShadowEntry,
  type SavedWord
} from '../types'

const emptyDay = (): DayProgress => ({ ear: 0, phrases: 0, speaking: 0 })

interface AppState {
  // --- Navegación (no se persiste) ---
  page: PageId
  hydrated: boolean
  setPage: (page: PageId) => void

  // --- Preferencias ---
  settings: Settings
  updateSettings: (patch: Partial<Settings>) => void
  interests: Interest[]
  toggleInterest: (interest: Interest) => void

  // --- Progreso diario y racha ---
  progressByDay: Record<string, DayProgress>
  streak: number
  lastActiveDate: string | null
  addMinutes: (goal: GoalId, minutes: number) => void

  // --- Mazo personal y repetición espaciada ---
  savedWords: SavedWord[]
  saveWord: (word: string, translation: string) => void
  removeWord: (word: string) => void
  cards: Record<string, CardState>
  rateCard: (phraseId: string, difficulty: Difficulty) => void

  // --- Registro de Shadowing (autoevaluación) ---
  shadowLog: ShadowEntry[]
  logShadow: (text: string, rating: 1 | 2 | 3) => void

  // --- Importador ---
  importedLessons: ImportedLesson[]
  addLesson: (title: string, text: string) => string | null
  removeLesson: (id: string) => void

  // --- Frase enviada desde el Importador al Shadowing (no se persiste) ---
  shadowText: string | null
  setShadowText: (text: string | null) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      page: 'today',
      hydrated: false,
      setPage: (page) => set({ page }),

      settings: {
        theme: 'system',
        textSize: 'normal',
        voiceSpeed: 1,
        goalMinutes: GOAL_MINUTES,
        newPerSession: 15
      },
      updateSettings: (patch) => set({ settings: { ...get().settings, ...patch } }),

      interests: ['gaming', 'tech'],
      toggleInterest: (interest) => {
        const current = get().interests
        const next = current.includes(interest)
          ? current.filter((i) => i !== interest)
          : [...current, interest]
        set({ interests: next })
      },

      progressByDay: {},
      streak: 0,
      lastActiveDate: null,
      addMinutes: (goal, minutes) => {
        const { progressByDay, streak, lastActiveDate } = get()
        const today = todayKey()
        const day = progressByDay[today] ?? emptyDay()
        const updated: DayProgress = {
          ...day,
          [goal]: Math.min(get().settings.goalMinutes, Math.max(0, day[goal] + minutes))
        }

        let newStreak = streak
        let newLast = lastActiveDate
        const totalToday = updated.ear + updated.phrases + updated.speaking
        if (totalToday > 0 && lastActiveDate !== today) {
          const gap = lastActiveDate ? daysBetween(lastActiveDate, today) : null
          newStreak = gap === 1 ? streak + 1 : 1
          newLast = today
        }

        set({
          progressByDay: { ...progressByDay, [today]: updated },
          streak: newStreak,
          lastActiveDate: newLast
        })
      },

      savedWords: [],
      saveWord: (word, translation) => {
        const key = word.toLowerCase()
        if (get().savedWords.some((w) => w.word === key)) return
        set({
          savedWords: [{ word: key, translation, addedAt: Date.now() }, ...get().savedWords]
        })
      },
      removeWord: (word) => set({ savedWords: get().savedWords.filter((w) => w.word !== word) }),

      cards: {},
      rateCard: (phraseId, difficulty) => {
        const today = todayKey()
        const prev: CardState = get().cards[phraseId] ?? {
          phraseId,
          intervalDays: 0,
          ease: 2.5,
          dueDate: today,
          reviews: 0
        }
        let ease = prev.ease
        let interval: number
        if (difficulty === 'hard') {
          ease = Math.max(1.3, ease - 0.2)
          interval = 0 // vuelve a mostrarse hoy mismo
        } else if (difficulty === 'good') {
          interval = prev.intervalDays < 1 ? 1 : Math.round(prev.intervalDays * ease)
        } else {
          ease = ease + 0.15
          interval = prev.intervalDays < 1 ? 3 : Math.round(prev.intervalDays * ease * 1.3)
        }
        const next: CardState = {
          phraseId,
          intervalDays: interval,
          ease,
          dueDate: addDays(today, interval),
          reviews: prev.reviews + 1
        }
        set({ cards: { ...get().cards, [phraseId]: next } })
      },

      shadowLog: [],
      logShadow: (text, rating) =>
        set({
          shadowLog: [...get().shadowLog, { date: todayKey(), text, rating }].slice(-300)
        }),

      importedLessons: [],
      addLesson: (title, text) => {
        const sentences = splitSentences(text)
        if (sentences.length === 0) return null
        const id = `l${Date.now()}`
        const lesson: ImportedLesson = {
          id,
          title: title.trim() || `Lección ${get().importedLessons.length + 1}`,
          sentences,
          createdAt: Date.now()
        }
        set({ importedLessons: [lesson, ...get().importedLessons] })
        return id
      },
      removeLesson: (id) =>
        set({ importedLessons: get().importedLessons.filter((l) => l.id !== id) }),

      shadowText: null,
      setShadowText: (text) => set({ shadowText: text })
    }),
    {
      name: 'fluentfast-store',
      version: 1,
      storage: createJSONStorage(() => appStorage),
      partialize: (s) => ({
        settings: s.settings,
        interests: s.interests,
        progressByDay: s.progressByDay,
        streak: s.streak,
        lastActiveDate: s.lastActiveDate,
        savedWords: s.savedWords,
        cards: s.cards,
        importedLessons: s.importedLessons,
        shadowLog: s.shadowLog
      }),
      onRehydrateStorage: () => () => {
        useAppStore.setState({ hydrated: true })
      }
    }
  )
)

// ---------- Selectores derivados ----------

/** Racha visible: si pasó más de un día sin practicar, se muestra 0. */
export function selectVisibleStreak(s: Pick<AppState, 'streak' | 'lastActiveDate'>): number {
  if (!s.lastActiveDate) return 0
  return daysBetween(s.lastActiveDate, todayKey()) <= 1 ? s.streak : 0
}

export function selectTodayProgress(s: Pick<AppState, 'progressByDay'>): DayProgress {
  return s.progressByDay[todayKey()] ?? emptyDay()
}

/** Frases que toca repasar hoy (nuevas o vencidas). */
export function selectDueCount(s: Pick<AppState, 'cards'>): number {
  const today = todayKey()
  return ALL_PHRASES.filter((p) => {
    const c = s.cards[p.id]
    return !c || c.dueDate <= today
  }).length
}

/** Minutos totales de los últimos `n` días (el último elemento es hoy). */
export function lastDaysMinutes(
  progressByDay: Record<string, DayProgress>,
  n: number
): { date: string; minutes: number }[] {
  const out: { date: string; minutes: number }[] = []
  for (let i = n - 1; i >= 0; i--) {
    const date = addDays(todayKey(), -i)
    const d = progressByDay[date]
    out.push({ date, minutes: d ? d.ear + d.phrases + d.speaking : 0 })
  }
  return out
}
