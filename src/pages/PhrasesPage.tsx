import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Eye, Headphones, Pause, Play, Volume2 } from 'lucide-react'
import { ALL_PHRASES } from '../data/mockData'
import { EVENT_TOGGLE_PLAY, useActiveMinutes } from '../hooks'
import { cancelSpeech, hasVoiceFor, sleep, speak } from '../lib/speech'
import { todayKey } from '../lib/dates'
import { useAppStore } from '../store/useAppStore'
import type { Difficulty, Phrase } from '../types'

const NEW_PER_SESSION = 15

type Tab = 'review' | 'handsfree'
type Filter = 'all' | 'frecuente' | 'conector'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'frecuente', label: 'Frases frecuentes' },
  { id: 'conector', label: 'Conectores de supervivencia' }
]

export default function PhrasesPage() {
  const [tab, setTab] = useState<Tab>('review')
  const [filter, setFilter] = useState<Filter>('all')
  const interests = useAppStore((s) => s.interests)
  const cards = useAppStore((s) => s.cards)

  // Frases del filtro, las afines a los intereses primero.
  const pool = useMemo(
    () =>
      ALL_PHRASES.filter((p) => filter === 'all' || p.category === filter).sort(
        (a, b) =>
          Number(b.interests.some((i) => interests.includes(i))) -
          Number(a.interests.some((i) => interests.includes(i)))
      ),
    [filter, interests]
  )

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-1 text-2xl font-semibold">Frases y Conectores</h1>
      <p className="mb-6 text-sm text-neutral-400">
        Repetición espaciada: lo difícil vuelve pronto, lo fácil tarda más en volver.
      </p>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-full border px-4 py-1.5 text-sm ${
              filter === f.id
                ? 'border-phrases bg-phrases/15 text-phrases'
                : 'border-surface-border text-neutral-400 hover:bg-surface-card'
            }`}
          >
            {f.label}
          </button>
        ))}
        <div className="ml-auto flex overflow-hidden rounded-full border border-surface-border text-sm">
          <button
            onClick={() => setTab('review')}
            className={`px-4 py-1.5 ${tab === 'review' ? 'bg-accent-strong text-white' : 'text-neutral-400'}`}
          >
            Repaso
          </button>
          <button
            onClick={() => setTab('handsfree')}
            className={`px-4 py-1.5 ${tab === 'handsfree' ? 'bg-accent-strong text-white' : 'text-neutral-400'}`}
          >
            Manos libres
          </button>
        </div>
      </div>

      {tab === 'review' ? (
        <Review pool={pool} cards={cards} key={filter} />
      ) : (
        <HandsFree pool={pool} key={filter} />
      )}
    </div>
  )
}

function Review({
  pool,
  cards
}: {
  pool: Phrase[]
  cards: Record<string, { dueDate: string }>
}) {
  const rateCard = useAppStore((s) => s.rateCard)
  const pulse = useActiveMinutes('phrases', false)

  const [queue, setQueue] = useState<string[]>(() => {
    const today = todayKey()
    const reviews = pool.filter((p) => cards[p.id] && cards[p.id].dueDate <= today)
    // Para no abrumar: máximo NEW_PER_SESSION frases nuevas por sesión de repaso.
    const fresh = pool.filter((p) => !cards[p.id]).slice(0, NEW_PER_SESSION)
    return [...reviews, ...fresh].map((p) => p.id)
  })
  const [revealed, setRevealed] = useState(false)

  const current = queue.length > 0 ? ALL_PHRASES.find((p) => p.id === queue[0]) : undefined

  const rate = (d: Difficulty) => {
    if (!current) return
    pulse()
    rateCard(current.id, d)
    setQueue((q) => (d === 'hard' ? [...q.slice(1), q[0]] : q.slice(1)))
    setRevealed(false)
  }

  useEffect(() => {
    if (current && revealed) void speak(current.en, 'en-US', 0.9)
  }, [current, revealed])

  useEffect(() => {
    const onToggle = () => {
      if (current) {
        pulse()
        setRevealed((r) => !r)
      }
    }
    window.addEventListener(EVENT_TOGGLE_PLAY, onToggle)
    return () => {
      window.removeEventListener(EVENT_TOGGLE_PLAY, onToggle)
      cancelSpeech()
    }
  }, [current, pulse])

  if (!current) {
    return (
      <div className="rounded-xl border border-surface-border bg-surface-card p-10 text-center">
        <p className="text-lg font-medium">¡Todo repasado por hoy! 🎉</p>
        <p className="mt-1 text-sm text-neutral-400">Vuelve mañana o prueba el modo Manos libres.</p>
      </div>
    )
  }

  return (
    <div>
      <p className="mb-3 text-xs text-neutral-500">{queue.length} por repasar</p>
      <div className="rounded-xl border border-surface-border bg-surface-card p-10 text-center">
        <span className="mb-4 inline-block rounded-full bg-phrases/15 px-3 py-0.5 text-xs text-phrases">
          {current.category === 'conector' ? 'Conector de supervivencia' : 'Frase frecuente'}
        </span>
        <p className="text-2xl font-medium">{current.es}</p>
        {revealed ? (
          <div className="mt-6">
            <p className="text-3xl font-semibold text-accent">{current.en}</p>
            <button
              onClick={() => void speak(current.en, 'en-US', 0.9)}
              className="mt-3 inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white"
            >
              <Volume2 size={16} /> Escuchar
            </button>
          </div>
        ) : (
          <button
            onClick={() => {
              pulse()
              setRevealed(true)
            }}
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-surface-border px-5 py-2 text-sm hover:bg-surface-hover"
          >
            <Eye size={16} /> Mostrar en inglés
          </button>
        )}
      </div>

      {revealed && (
        <div className="mt-4 grid grid-cols-3 gap-3">
          <button onClick={() => rate('hard')} className="rounded-lg bg-red-500/15 py-3 font-medium text-red-300 hover:bg-red-500/25">
            Difícil
          </button>
          <button onClick={() => rate('good')} className="rounded-lg bg-yellow-500/15 py-3 font-medium text-yellow-300 hover:bg-yellow-500/25">
            Bien
          </button>
          <button onClick={() => rate('easy')} className="rounded-lg bg-green-500/15 py-3 font-medium text-green-300 hover:bg-green-500/25">
            Fácil
          </button>
        </div>
      )}
    </div>
  )
}

function HandsFree({ pool }: { pool: Phrase[] }) {
  const [running, setRunning] = useState(false)
  const [index, setIndex] = useState(0)
  const [stage, setStage] = useState<'es' | 'think' | 'en' | 'repeat'>('es')
  const runRef = useRef(0)
  const [esVoice, setEsVoice] = useState<boolean | null>(null)
  const esVoiceRef = useRef<boolean | null>(null)

  useEffect(() => {
    void hasVoiceFor('es').then((v) => {
      setEsVoice(v)
      esVoiceRef.current = v
    })
  }, [])

  useActiveMinutes('phrases', running)

  const stop = useCallback(() => {
    runRef.current += 1
    cancelSpeech()
    setRunning(false)
  }, [])

  const start = useCallback(async () => {
    const run = ++runRef.current
    setRunning(true)
    let i = index
    const alive = () => run === runRef.current
    while (alive()) {
      const p = pool[i % pool.length]
      setIndex(i % pool.length)
      setStage('es')
      // Sin voz en español instalada no se lee (una voz inglesa la pronunciaría mal): se muestra en pantalla.
      if (esVoiceRef.current === false) await sleep(2500)
      else await speak(p.es, 'es-ES', 1)
      if (!alive()) return
      setStage('think')
      await sleep(3000)
      if (!alive()) return
      setStage('en')
      await speak(p.en, 'en-US', 0.9)
      if (!alive()) return
      setStage('repeat')
      await sleep(3000)
      i += 1
    }
  }, [index, pool])

  useEffect(() => {
    const onToggle = () => {
      if (running) stop()
      else void start()
    }
    window.addEventListener(EVENT_TOGGLE_PLAY, onToggle)
    return () => window.removeEventListener(EVENT_TOGGLE_PLAY, onToggle)
  }, [running, start, stop])

  // Al salir de la pantalla se detiene el bucle.
  useEffect(() => stop, [stop])

  const phrase = pool[index % pool.length]
  const stageText: Record<typeof stage, string> = {
    es: 'Escucha la frase en español…',
    think: 'Piensa cómo se dice en inglés (3 s)…',
    en: 'Escucha la frase en inglés…',
    repeat: '¡Repítela en voz alta! (3 s)'
  }

  return (
    <div className="rounded-xl border border-surface-border bg-surface-card p-10 text-center">
      <Headphones className="mx-auto mb-4 text-phrases" size={28} />
      {esVoice === false && (
        <p className="mb-4 rounded-md bg-yellow-500/10 p-3 text-left text-xs text-yellow-300">
          No hay una voz en español instalada en Windows, así que la frase en español se muestra en pantalla
          pero no se lee. Puedes agregar una en Configuración &gt; Hora e idioma &gt; Voz.
        </p>
      )}
      <p className="mb-6 text-sm text-neutral-400">
        Bucle continuo: español → pausa 3 s → inglés → pausa 3 s. Puedes minimizar la ventana y seguir usando la PC.
      </p>
      <p className="text-2xl font-medium">{phrase.es}</p>
      <p className={`mt-3 text-3xl font-semibold text-accent ${stage === 'en' || stage === 'repeat' ? '' : 'opacity-0'}`}>
        {phrase.en}
      </p>
      <p className="mt-6 h-5 text-sm text-neutral-400">{running ? stageText[stage] : 'Detenido'}</p>
      <button
        onClick={() => (running ? stop() : void start())}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent-strong px-6 py-2.5 font-medium text-white hover:opacity-90"
      >
        {running ? <Pause size={18} /> : <Play size={18} />}
        {running ? 'Detener' : 'Iniciar manos libres'}
      </button>
    </div>
  )
}
