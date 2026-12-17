import { Ear, Flame, MessageSquareQuote, Mic, Plus, type LucideIcon } from 'lucide-react'
import ProgressRing from '../components/ProgressRing'
import { DIALOGUES, INTERESTS, ALL_PHRASES } from '../data/mockData'
import {
  lastDaysMinutes,
  selectDueCount,
  selectTodayProgress,
  selectVisibleStreak,
  useAppStore
} from '../store/useAppStore'
import { GOAL_MINUTES, type GoalId, type PageId } from '../types'

const GOALS: {
  id: GoalId
  label: string
  hint: string
  page: PageId
  color: string
  icon: LucideIcon
}[] = [
  { id: 'ear', label: 'Oído', hint: 'Escucha diálogos reales', page: 'ear', color: '#60cdff', icon: Ear },
  { id: 'phrases', label: 'Frases clave', hint: 'Repasa tarjetas', page: 'phrases', color: '#a78bfa', icon: MessageSquareQuote },
  { id: 'speaking', label: 'Shadowing / Habla', hint: 'Imita y conversa', page: 'speak', color: '#34d399', icon: Mic }
]

export default function TodayPage() {
  const today = useAppStore(selectTodayProgress)
  const streak = useAppStore(selectVisibleStreak)
  const dueCount = useAppStore(selectDueCount)
  const interests = useAppStore((s) => s.interests)
  const toggleInterest = useAppStore((s) => s.toggleInterest)
  const addMinutes = useAppStore((s) => s.addMinutes)
  const setPage = useAppStore((s) => s.setPage)
  const savedCount = useAppStore((s) => s.savedWords.length)
  const progressByDay = useAppStore((s) => s.progressByDay)
  const cards = useAppStore((s) => s.cards)
  const shadowLog = useAppStore((s) => s.shadowLog)

  const week = lastDaysMinutes(progressByDay, 7)
  const weekMax = Math.max(30, ...week.map((d) => d.minutes))
  const weekTotal = week.reduce((a, d) => a + d.minutes, 0)
  const phraseCards = Object.values(cards).filter((c) => !c.phraseId.startsWith('w:'))
  const learned = phraseCards.filter((c) => c.intervalDays >= 7).length
  const reviewed = phraseCards.length
  const shadowAvg = shadowLog.length
    ? shadowLog.reduce((a, e) => a + e.rating, 0) / shadowLog.length
    : 0

  const total = today.ear + today.phrases + today.speaking
  const totalMax = GOAL_MINUTES * GOALS.length
  const done = total >= totalMax

  const relevantDialogues = DIALOGUES.filter((d) => interests.includes(d.interest)).length
  const relevantPhrases = ALL_PHRASES.filter((p) => p.interests.some((i) => interests.includes(i))).length

  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Hoy</h1>
          <p className="text-sm text-neutral-400">
            {done ? '¡Meta de 30 minutos completada! 🎉' : '30 minutos al día: 3 metas de 10 minutos.'}
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-surface-card px-4 py-2 text-sm">
          <Flame size={18} className={streak > 0 ? 'text-orange-400' : 'text-neutral-500'} />
          <span className="font-semibold">{streak}</span>
          <span className="text-neutral-400">{streak === 1 ? 'día seguido' : 'días seguidos'}</span>
        </div>
      </header>

      <section className="mb-8 flex flex-wrap items-center gap-10 rounded-xl border border-surface-border bg-surface-card p-8">
        <ProgressRing
          segments={GOALS.map((g) => ({ value: today[g.id], max: GOAL_MINUTES, color: g.color }))}
          centerTop={`${total}/${totalMax}`}
          centerBottom="minutos hoy"
        />

        <ul className="min-w-[280px] flex-1 space-y-4">
          {GOALS.map((g) => {
            const Icon = g.icon
            const value = today[g.id]
            return (
              <li key={g.id} className="flex items-center gap-3">
                <span
                  className="flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{ background: g.color + '22', color: g.color }}
                >
                  <Icon size={20} />
                </span>
                <button
                  onClick={() => setPage(g.page)}
                  className="flex-1 text-left"
                  title={`Ir a ${g.label}`}
                >
                  <div className="text-sm font-medium">{g.label}</div>
                  <div className="text-xs text-neutral-400">
                    {g.hint} · {value}/{GOAL_MINUTES} min
                  </div>
                </button>
                <button
                  onClick={() => addMinutes(g.id, 1)}
                  disabled={value >= GOAL_MINUTES}
                  title="Registrar 1 minuto"
                  className="flex items-center gap-1 rounded-md border border-surface-border px-2.5 py-1.5 text-xs text-neutral-300 hover:bg-surface-hover disabled:opacity-40"
                >
                  <Plus size={14} /> 1 min
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-400">
          Mis intereses
        </h2>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((it) => {
            const active = interests.includes(it.id)
            return (
              <button
                key={it.id}
                onClick={() => toggleInterest(it.id)}
                className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${
                  active
                    ? 'border-accent bg-accent/15 text-accent'
                    : 'border-surface-border text-neutral-400 hover:bg-surface-card'
                }`}
              >
                {it.label}
              </button>
            )
          })}
        </div>
      </section>

      <section className="mb-8 rounded-xl border border-surface-border bg-surface-card p-6">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-400">
            Últimos 7 días
          </h2>
          <span className="text-xs text-neutral-500">{weekTotal} min en total</span>
        </div>
        <div className="flex h-28 items-end gap-3">
          {week.map((d, i) => {
            const label = new Date(d.date + 'T00:00:00').toLocaleDateString('es', { weekday: 'short' })
            const isToday = i === week.length - 1
            return (
              <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex h-20 w-full items-end">
                  <div
                    title={`${d.minutes} min`}
                    className={`w-full rounded-t ${isToday ? 'bg-accent' : 'bg-accent/50'}`}
                    style={{ height: `${Math.max(d.minutes > 0 ? 6 : 2, (d.minutes / weekMax) * 100)}%` }}
                  />
                </div>
                <span className="text-xs text-neutral-500">{label}</span>
              </div>
            )
          })}
        </div>
      </section>

      <section className="mb-4 grid gap-4 sm:grid-cols-3">
        <Stat label="Frases repasadas" value={reviewed} sub="al menos una vez" />
        <Stat label="Frases dominadas" value={learned} sub="vuelven en 7 días o más" />
        <Stat
          label="Shadowings hechos"
          value={shadowLog.length}
          sub={shadowLog.length ? `parecido medio ${shadowAvg.toFixed(1)}/3` : 'aún sin autoevaluar'}
        />
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Stat label="Diálogos para ti" value={relevantDialogues} sub={`de ${DIALOGUES.length}`} />
        <Stat label="Frases por repasar" value={dueCount} sub={`${relevantPhrases} afines a tus intereses`} />
        <Stat label="Palabras guardadas" value={savedCount} sub="en tu mazo personal" />
      </section>
    </div>
  )
}

function Stat({ label, value, sub }: { label: string; value: number; sub: string }) {
  return (
    <div className="rounded-xl border border-surface-border bg-surface-card p-5">
      <div className="text-xs text-neutral-400">{label}</div>
      <div className="mt-1 text-3xl font-semibold">{value}</div>
      <div className="text-xs text-neutral-500">{sub}</div>
    </div>
  )
}
