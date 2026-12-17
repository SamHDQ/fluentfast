import { useEffect, useState } from 'react'
import { BookmarkPlus, Check, Volume2, X } from 'lucide-react'
import { translateWord } from '../services/aiService'
import { speak } from '../lib/speech'
import { useAppStore } from '../store/useAppStore'

interface Popover {
  word: string
  x: number
  y: number
  translation: string | null | 'loading'
}

interface Props {
  text: string
  /** Se llama al hacer clic en una palabra (por ejemplo, para pausar el audio). */
  onWordClick?: () => void
  className?: string
}

const TOKEN = /([A-Za-z]+(?:'[A-Za-z]+)?)/

/** Texto en inglés con palabras clicables: tarjeta flotante con traducción y botón de guardar. */
export default function ClickableText({ text, onWordClick, className }: Props) {
  const [pop, setPop] = useState<Popover | null>(null)
  const saveWord = useAppStore((s) => s.saveWord)
  const savedWords = useAppStore((s) => s.savedWords)

  useEffect(() => {
    if (!pop) return
    const close = () => setPop(null)
    window.addEventListener('click', close)
    return () => window.removeEventListener('click', close)
  }, [pop])

  const handleClick = (e: React.MouseEvent<HTMLSpanElement>, word: string) => {
    e.stopPropagation()
    onWordClick?.()
    const rect = e.currentTarget.getBoundingClientRect()
    const x = Math.min(Math.max(rect.left + rect.width / 2, 130), window.innerWidth - 130)
    setPop({ word, x, y: rect.bottom + 8, translation: 'loading' })
    void translateWord(word, text).then((t) => {
      setPop((cur) => (cur && cur.word === word ? { ...cur, translation: t } : cur))
    })
  }

  const parts = text.split(TOKEN)
  const isSaved = pop ? savedWords.some((w) => w.word === pop.word.toLowerCase()) : false

  return (
    <span className={className}>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span
            key={i}
            onClick={(e) => handleClick(e, part)}
            className={`cursor-pointer rounded px-0.5 hover:bg-accent/20 hover:text-accent ${
              pop?.word === part ? 'bg-accent/20 text-accent' : ''
            }`}
          >
            {part}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}

      {pop && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="fixed z-50 w-60 -translate-x-1/2 rounded-lg border border-surface-border bg-surface-card p-3 text-sm shadow-xl"
          style={{ left: pop.x, top: pop.y }}
        >
          <div className="mb-1 flex items-center justify-between">
            <span className="text-base font-semibold">{pop.word}</span>
            <span className="flex gap-1">
              <button
                title="Escuchar"
                onClick={() => void speak(pop.word, 'en-US', 0.8)}
                className="rounded p-1 text-neutral-400 hover:bg-surface-hover hover:text-white"
              >
                <Volume2 size={16} />
              </button>
              <button
                title="Cerrar"
                onClick={() => setPop(null)}
                className="rounded p-1 text-neutral-400 hover:bg-surface-hover hover:text-white"
              >
                <X size={16} />
              </button>
            </span>
          </div>
          <p className="mb-3 text-neutral-300">
            {pop.translation === 'loading'
              ? 'Buscando…'
              : pop.translation ?? 'Sin traducción local. Configura una API de IA para traducir cualquier palabra.'}
          </p>
          <button
            disabled={isSaved || typeof pop.translation !== 'string' || pop.translation === 'loading'}
            onClick={() => {
              if (typeof pop.translation === 'string' && pop.translation !== 'loading') {
                saveWord(pop.word, pop.translation)
              }
            }}
            className="flex w-full items-center justify-center gap-2 rounded-md bg-accent-strong px-3 py-1.5 text-white hover:opacity-90 disabled:opacity-40"
          >
            {isSaved ? <Check size={16} /> : <BookmarkPlus size={16} />}
            {isSaved ? 'Guardada en tu mazo' : 'Guardar en mi mazo'}
          </button>
        </div>
      )}
    </span>
  )
}
