import { useEffect, useRef, useState } from 'react'
import { AudioLines } from 'lucide-react'
import { toMono16k } from '../lib/audio'
import { comparePronunciation, type PronunciationResult } from '../lib/pronunciation'

interface Props {
  target: string
  audioUrl: string
}

/** Evalúa si la grabación se entiende, comparando lo que oye Whisper con la frase. */
export default function PronunciationCheck({ target, audioUrl }: Props) {
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const [heard, setHeard] = useState('')
  const [result, setResult] = useState<PronunciationResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const current = useRef(audioUrl)

  // Una grabación o frase nueva borra el resultado anterior.
  useEffect(() => {
    current.current = audioUrl + target
    setResult(null)
    setError(null)
    setBusy(false)
  }, [audioUrl, target])

  useEffect(() => window.electronAPI?.stt.onProgress(setProgress), [])

  if (!window.electronAPI) return null

  const evaluate = async () => {
    const key = current.current
    setBusy(true)
    setError(null)
    setResult(null)
    try {
      const audio = await toMono16k(audioUrl)
      const r = await window.electronAPI!.stt.transcribe(audio)
      if (key !== current.current) return
      if (r.ok) {
        setHeard(r.text)
        setResult(comparePronunciation(target, r.text))
      } else {
        setError(`No se pudo evaluar: ${r.error}`)
      }
    } catch (e) {
      if (key === current.current) setError(e instanceof Error ? e.message : 'No se pudo leer la grabación.')
    }
    if (key === current.current) {
      setBusy(false)
      setProgress(null)
    }
  }

  return (
    <div className="mt-5">
      <button
        onClick={() => void evaluate()}
        disabled={busy}
        className="inline-flex items-center gap-2 rounded-full border border-accent px-5 py-2 text-sm text-accent hover:bg-accent/10 disabled:opacity-50"
      >
        <AudioLines size={16} /> {busy ? 'Evaluando…' : 'Evaluar pronunciación'}
      </button>
      {busy && (
        <p className="mt-2 text-xs text-neutral-500">
          {progress !== null && progress < 100
            ? `Descargando el modelo de voz (solo la primera vez): ${progress}%`
            : 'La primera vez se descarga un modelo de unos 40 MB; después funciona sin internet.'}
        </p>
      )}
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      {result && (
        <div className="mt-4">
          <p className="text-3xl font-semibold">{result.score}%</p>
          <p className="mt-2 text-lg">
            {result.words.map((w, i) => (
              <span key={i} className={`mx-0.5 ${w.ok ? 'text-green-400' : 'text-red-400 underline'}`}>
                {w.word}
              </span>
            ))}
          </p>
          <p className="mt-2 text-sm text-neutral-400">Se entendió: «{heard || '(nada)'}»</p>
          <p className="mt-1 text-xs text-neutral-600">
            Es una estimación de si se te entiende, no un análisis de cada sonido.
          </p>
        </div>
      )}
    </div>
  )
}
