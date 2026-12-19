import PageHeader from '../components/PageHeader'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Mic, Play, Plus, Trash2, Volume2 } from 'lucide-react'
import ClickableText from '../components/ClickableText'
import { useActiveMinutes } from '../hooks'
import { cancelSpeech, speak } from '../lib/speech'
import { useAppStore } from '../store/useAppStore'

export default function ImportPage() {
  const lessons = useAppStore((s) => s.importedLessons)
  const addLesson = useAppStore((s) => s.addLesson)
  const removeLesson = useAppStore((s) => s.removeLesson)
  const setShadowText = useAppStore((s) => s.setShadowText)
  const setPage = useAppStore((s) => s.setPage)

  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const [playingIdx, setPlayingIdx] = useState<number | null>(null)
  const runRef = useRef(0)

  const pulse = useActiveMinutes('ear', playingIdx !== null)

  useEffect(
    () => () => {
      runRef.current += 1
      cancelSpeech()
    },
    []
  )

  const lesson = lessons.find((l) => l.id === openId)

  const create = () => {
    const id = addLesson(title, text)
    if (!id) {
      setError('Pega un texto en inglés con al menos una oración.')
      return
    }
    setError(null)
    setTitle('')
    setText('')
    setOpenId(id)
  }

  const playSentence = async (i: number, sentence: string) => {
    pulse()
    const run = ++runRef.current
    cancelSpeech()
    setPlayingIdx(i)
    await speak(sentence, 'en-US', 1)
    if (run === runRef.current) setPlayingIdx(null)
  }

  const playAll = async () => {
    if (!lesson) return
    const run = ++runRef.current
    cancelSpeech()
    for (let i = 0; i < lesson.sentences.length; i++) {
      setPlayingIdx(i)
      await speak(lesson.sentences[i], 'en-US', 1)
      if (run !== runRef.current) return
    }
    setPlayingIdx(null)
  }

  if (lesson) {
    return (
      <div className="mx-auto max-w-4xl">
        <button
          onClick={() => {
            runRef.current += 1
            cancelSpeech()
            setPlayingIdx(null)
            setOpenId(null)
          }}
          className="mb-4 flex items-center gap-2 text-sm text-neutral-400 hover:text-neutral-100"
        >
          <ArrowLeft size={16} /> Volver
        </button>
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">{lesson.title}</h1>
          <button
            onClick={() => void playAll()}
            className="btn-primary"
          >
            <Play size={16} /> Escuchar todo
          </button>
        </div>
        <p className="mb-4 text-sm text-neutral-400">
          Haz clic en cualquier palabra para ver su traducción. {lesson.sentences.length} oraciones.
        </p>
        <ol className="space-y-2">
          {lesson.sentences.map((s, i) => (
            <li
              key={i}
              className={`flex items-start gap-3 rounded-lg border p-3 ${
                playingIdx === i ? 'border-accent bg-accent/10' : 'border-surface-border bg-surface-card'
              }`}
            >
              <span className="mt-1 w-6 text-right text-xs text-neutral-500">{i + 1}</span>
              <ClickableText text={s} className="flex-1 text-lg leading-relaxed" />
              <button
                title="Escuchar"
                onClick={() => void playSentence(i, s)}
                className="btn-icon"
              >
                <Volume2 size={16} />
              </button>
              <button
                title="Practicar Shadowing con esta frase"
                onClick={() => {
                  runRef.current += 1
                  cancelSpeech()
                  setShadowText(s)
                  setPage('speak')
                }}
                className="btn-icon text-speak"
              >
                <Mic size={16} />
              </button>
            </li>
          ))}
        </ol>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        title="Importar contenido real"
        subtitle={<>
        Pega la transcripción de un video de YouTube, un stream o un artículo en inglés y conviértela en una lección.
        </>}
      />

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Título (opcional)"
        className="input mb-3 w-full"
      />
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={9}
        placeholder="Pega aquí el texto en inglés…"
        className="input w-full py-3 leading-relaxed"
      />
      {error && <p className="mt-2 text-sm text-bad">{error}</p>}
      <button
        onClick={create}
        className="btn-primary mt-4"
      >
        <Plus size={16} /> Crear lección
      </button>

      {lessons.length > 0 && (
        <section className="mt-10">
          <h2 className="section-title">
            Mis lecciones
          </h2>
          <ul className="space-y-2">
            {lessons.map((l) => (
              <li
                key={l.id}
                className="flex items-center justify-between card px-5 py-3"
              >
                <button onClick={() => setOpenId(l.id)} className="flex-1 text-left">
                  <div className="font-medium">{l.title}</div>
                  <div className="text-xs text-neutral-500">{l.sentences.length} oraciones</div>
                </button>
                <button
                  title="Eliminar"
                  onClick={() => removeLesson(l.id)}
                  className="btn-icon hover:text-bad"
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
