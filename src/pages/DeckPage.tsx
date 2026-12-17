import { useMemo, useState } from 'react'
import { Eye, Trash2, Volume2 } from 'lucide-react'
import { useActiveMinutes } from '../hooks'
import { speak } from '../lib/speech'
import { todayKey } from '../lib/dates'
import { useAppStore } from '../store/useAppStore'
import type { Difficulty } from '../types'

const cardKey = (word: string) => `w:${word}`

export default function DeckPage() {
  const savedWords = useAppStore((s) => s.savedWords)
  const removeWord = useAppStore((s) => s.removeWord)
  const cards = useAppStore((s) => s.cards)
  const rateCard = useAppStore((s) => s.rateCard)
  const pulse = useActiveMinutes('phrases', false)

  const [reviewing, setReviewing] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [skipped, setSkipped] = useState<string[]>([])

  const due = useMemo(() => {
    const today = todayKey()
    return savedWords.filter((w) => {
      const c = cards[cardKey(w.word)]
      return (!c || c.dueDate <= today) && !skipped.includes(w.word)
    })
  }, [savedWords, cards, skipped])

  const current = due[0]

  const rate = (d: Difficulty) => {
    if (!current) return
    pulse()
    rateCard(cardKey(current.word), d)
    // "Difícil" vuelve a salir hoy: se aparta al final de esta sesión.
    if (d === 'hard') setSkipped((s) => [...s, current.word])
    setRevealed(false)
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-1 text-2xl font-semibold">Mi mazo</h1>
      <p className="mb-6 text-sm text-neutral-400">
        Las palabras que guardas al leer o escuchar. {savedWords.length} guardadas · {due.length} por repasar.
      </p>

      {savedWords.length === 0 ? (
        <div className="rounded-xl border border-surface-border bg-surface-card p-10 text-center text-sm text-neutral-400">
          Aún no hay palabras. En Oído o Importar, haz clic en una palabra y pulsa «Guardar en mi mazo».
        </div>
      ) : (
        <>
          <button
            onClick={() => {
              setReviewing((r) => !r)
              setRevealed(false)
              setSkipped([])
            }}
            className="mb-6 rounded-full bg-accent-strong px-5 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            {reviewing ? 'Cerrar repaso' : 'Repasar palabras'}
          </button>

          {reviewing && (
            <div className="mb-8 rounded-xl border border-surface-border bg-surface-card p-10 text-center">
              {!current ? (
                <p className="text-lg font-medium">¡No quedan palabras por repasar hoy! 🎉</p>
              ) : (
                <>
                  <p className="text-4xl font-semibold">{current.word}</p>
                  <button
                    onClick={() => void speak(current.word, 'en-US', 0.8)}
                    className="mt-2 inline-flex items-center gap-1 text-sm text-neutral-400 hover:text-white"
                  >
                    <Volume2 size={14} /> Escuchar
                  </button>
                  {revealed ? (
                    <>
                      <p className="mt-6 text-2xl text-accent">{current.translation}</p>
                      <div className="mt-6 grid grid-cols-3 gap-3">
                        <button onClick={() => rate('hard')} className="rounded-lg bg-red-500/15 py-3 text-red-300 hover:bg-red-500/25">Difícil</button>
                        <button onClick={() => rate('good')} className="rounded-lg bg-yellow-500/15 py-3 text-yellow-300 hover:bg-yellow-500/25">Bien</button>
                        <button onClick={() => rate('easy')} className="rounded-lg bg-green-500/15 py-3 text-green-300 hover:bg-green-500/25">Fácil</button>
                      </div>
                    </>
                  ) : (
                    <button
                      onClick={() => {
                        pulse()
                        setRevealed(true)
                      }}
                      className="mt-8 inline-flex items-center gap-2 rounded-full border border-surface-border px-5 py-2 text-sm hover:bg-surface-hover"
                    >
                      <Eye size={16} /> Mostrar traducción
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          <ul className="space-y-2">
            {savedWords.map((w) => (
              <li
                key={w.word}
                className="flex items-center justify-between rounded-lg border border-surface-border bg-surface-card px-4 py-2.5"
              >
                <div>
                  <span className="font-medium">{w.word}</span>
                  <span className="ml-3 text-sm text-neutral-400">{w.translation}</span>
                </div>
                <button
                  title="Quitar del mazo"
                  onClick={() => removeWord(w.word)}
                  className="rounded p-1.5 text-neutral-500 hover:bg-surface-hover hover:text-red-400"
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
