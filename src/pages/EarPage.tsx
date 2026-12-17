import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle2, Pause, Play, RotateCcw, XCircle } from 'lucide-react'
import ClickableText from '../components/ClickableText'
import { DIALOGUES } from '../data/mockData'
import { EVENT_TOGGLE_PLAY, useActiveMinutes } from '../hooks'
import { cancelSpeech, speak } from '../lib/speech'
import { useAppStore } from '../store/useAppStore'

type Rate = 0.75 | 1

export default function EarPage() {
  const interests = useAppStore((s) => s.interests)
  const addMinutes = useAppStore((s) => s.addMinutes)

  // Primero los diálogos afines a los intereses del usuario.
  const ordered = useMemo(
    () =>
      [...DIALOGUES].sort(
        (a, b) => Number(interests.includes(b.interest)) - Number(interests.includes(a.interest))
      ),
    [interests]
  )

  const [dialogueId, setDialogueId] = useState(ordered[0].id)
  const dialogue = ordered.find((d) => d.id === dialogueId) ?? ordered[0]

  const [lineIdx, setLineIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [rate, setRate] = useState<Rate>(1)
  const [finished, setFinished] = useState(false)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [rewarded, setRewarded] = useState(false)
  const runRef = useRef(0)

  useActiveMinutes('ear', playing)

  const stop = useCallback(() => {
    runRef.current += 1
    cancelSpeech()
    setPlaying(false)
  }, [])

  const play = useCallback(
    async (from: number) => {
      const run = ++runRef.current
      setPlaying(true)
      setFinished(false)
      for (let i = from; i < dialogue.lines.length; i++) {
        setLineIdx(i)
        await speak(dialogue.lines[i].en, 'en-US', rate)
        if (run !== runRef.current) return
      }
      setPlaying(false)
      setFinished(true)
      setLineIdx(0)
    },
    [dialogue, rate]
  )

  // Espacio: pausar / reproducir
  useEffect(() => {
    const onToggle = () => {
      if (playing) stop()
      else void play(lineIdx)
    }
    window.addEventListener(EVENT_TOGGLE_PLAY, onToggle)
    return () => window.removeEventListener(EVENT_TOGGLE_PLAY, onToggle)
  }, [playing, lineIdx, play, stop])

  // Al salir de la pantalla se detiene el audio.
  useEffect(() => stop, [stop])

  const selectDialogue = (id: string) => {
    stop()
    setDialogueId(id)
    setLineIdx(0)
    setFinished(false)
    setAnswers({})
    setRewarded(false)
  }

  const answered = Object.keys(answers).length
  const allAnswered = answered === dialogue.questions.length
  const correct = dialogue.questions.filter((q, i) => answers[i] === q.correctIndex).length

  useEffect(() => {
    if (allAnswered && !rewarded) {
      setRewarded(true)
      addMinutes('ear', 1)
    }
  }, [allAnswered, rewarded, addMinutes])

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-1 text-2xl font-semibold">Entrenamiento de Oído</h1>
      <p className="mb-6 text-sm text-neutral-400">
        Escucha, haz clic en cualquier palabra para ver su traducción y guárdala. Espacio = pausar / reproducir.
      </p>

      <div className="mb-6 flex flex-wrap gap-2">
        {ordered.map((d) => (
          <button
            key={d.id}
            onClick={() => selectDialogue(d.id)}
            className={`rounded-full border px-4 py-1.5 text-sm ${
              d.id === dialogue.id
                ? 'border-accent bg-accent/15 text-accent'
                : 'border-surface-border text-neutral-400 hover:bg-surface-card'
            }`}
          >
            {d.title} · ~{d.durationSec}s
          </button>
        ))}
      </div>

      <div className="mb-4 flex items-center gap-3">
        <button
          onClick={() => (playing ? stop() : void play(finished ? 0 : lineIdx))}
          className="flex items-center gap-2 rounded-full bg-accent-strong px-5 py-2 font-medium text-white hover:opacity-90"
        >
          {playing ? <Pause size={18} /> : <Play size={18} />}
          {playing ? 'Pausar' : 'Reproducir'}
        </button>
        <button
          onClick={() => {
            stop()
            void play(0)
          }}
          title="Reiniciar"
          className="rounded-full border border-surface-border p-2.5 text-neutral-300 hover:bg-surface-hover"
        >
          <RotateCcw size={18} />
        </button>
        <div className="ml-auto flex overflow-hidden rounded-full border border-surface-border text-sm">
          {([0.75, 1] as Rate[]).map((r) => (
            <button
              key={r}
              onClick={() => {
                stop()
                setRate(r)
              }}
              className={`px-4 py-1.5 ${rate === r ? 'bg-accent-strong text-white' : 'text-neutral-400 hover:bg-surface-card'}`}
            >
              {r}x
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-surface-border bg-surface-card p-6">
        {dialogue.lines.map((line, i) => (
          <div
            key={i}
            className={`rounded-lg p-3 transition-colors ${
              playing && i === lineIdx ? 'bg-accent/10 ring-1 ring-accent/40' : ''
            }`}
          >
            <div className="mb-0.5 text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {line.speaker}
            </div>
            <ClickableText text={line.en} onWordClick={stop} className="text-lg leading-relaxed" />
            {finished && <div className="mt-1 text-sm text-neutral-500">{line.es}</div>}
          </div>
        ))}
      </div>

      {finished && (
        <section className="mt-6 rounded-xl border border-surface-border bg-surface-card p-6">
          <h2 className="mb-4 text-lg font-semibold">Comprensión auditiva</h2>
          {dialogue.questions.map((q, qi) => (
            <div key={qi} className="mb-5">
              <p className="mb-2 font-medium">{q.question}</p>
              <div className="space-y-2">
                {q.options.map((opt, oi) => {
                  const chosen = answers[qi]
                  const isChosen = chosen === oi
                  const reveal = chosen !== undefined
                  const isRight = oi === q.correctIndex
                  return (
                    <button
                      key={oi}
                      disabled={reveal}
                      onClick={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                      className={`flex w-full items-center justify-between rounded-md border px-4 py-2 text-left text-sm ${
                        reveal && isRight
                          ? 'border-green-500 bg-green-500/10'
                          : reveal && isChosen
                            ? 'border-red-500 bg-red-500/10'
                            : 'border-surface-border hover:bg-surface-hover'
                      }`}
                    >
                      {opt}
                      {reveal && isRight && <CheckCircle2 size={16} className="text-green-400" />}
                      {reveal && isChosen && !isRight && <XCircle size={16} className="text-red-400" />}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
          {allAnswered && (
            <p className="text-sm text-neutral-300">
              Resultado: {correct}/{dialogue.questions.length}. Se sumó 1 minuto extra a tu meta de Oído.
            </p>
          )}
        </section>
      )}
    </div>
  )
}
