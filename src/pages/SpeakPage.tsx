import PageHeader from '../components/PageHeader'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Bot, ExternalLink, Mic, MicOff, Play, Send, Square, Volume2, VolumeX } from 'lucide-react'
import { ALL_PHRASES, DIALOGUES } from '../data/mockData'
import { EVENT_RECORD, EVENT_TOGGLE_PLAY, useActiveMinutes } from '../hooks'
import { MicRecorder, playAudioUrl } from '../lib/recorder'
import { cancelSpeech, speak } from '../lib/speech'
import { toMono16k } from '../lib/audio'
import {
  aiModeLabel,
  buildGeminiPrompt,
  chat,
  chatLocal,
  getLocalStatus,
  type LocalStatus,
  getAiMode,
  SCENARIOS,
  type AiMode,
  type ChatMessage
} from '../services/aiService'
import { useAppStore } from '../store/useAppStore'
import PronunciationCheck from '../components/PronunciationCheck'

type Tab = 'shadowing' | 'roleplay'
type RoleplayView = 'app' | 'local' | 'gemini'

export default function SpeakPage() {
  const [tab, setTab] = useState<Tab>('shadowing')
  return (
    <div className="mx-auto flex h-full max-w-4xl flex-col">
      <PageHeader
        title="Gimnasio de Habla"
        subtitle={<>
        Imita a un nativo (Shadowing) o conversa con tu tutor de IA.
        </>}
        aside={
          <div className="segmented">
            <button
              onClick={() => setTab('shadowing')}
              className={`segment ${tab === 'shadowing' ? 'segment-on' : ''}`}
            >
              Shadowing
            </button>
            <button
              onClick={() => setTab('roleplay')}
              className={`segment ${tab === 'roleplay' ? 'segment-on' : ''}`}
            >
              Roleplay con IA
            </button>
          </div>
        }
      />
      {tab === 'shadowing' ? <Shadowing /> : <Roleplay />}
    </div>
  )
}

// ============================ SHADOWING ============================

function Shadowing() {
  const shadowText = useAppStore((s) => s.shadowText)
  const setShadowText = useAppStore((s) => s.setShadowText)
  const logShadow = useAppStore((s) => s.logShadow)
  const [compared, setCompared] = useState(false)
  const [rated, setRated] = useState(false)

  const options = useMemo(() => {
    const base = [
      ...ALL_PHRASES.filter((p) => p.category === 'frecuente').map((p) => p.en),
      ...DIALOGUES.flatMap((d) => d.lines.map((l) => l.en))
    ]
    return shadowText ? [shadowText, ...base.filter((t) => t !== shadowText)] : base
  }, [shadowText])

  const [text, setText] = useState(options[0])
  const [recording, setRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const recorderRef = useRef<MicRecorder | null>(null)
  const urlRef = useRef<string | null>(null)

  const pulse = useActiveMinutes('speaking', recording || busy)

  // Una frase enviada desde el Importador se selecciona automáticamente.
  useEffect(() => {
    if (shadowText) {
      setText(shadowText)
      setShadowText(null)
    }
  }, [shadowText, setShadowText])

  useEffect(() => {
    urlRef.current = audioUrl
  }, [audioUrl])

  useEffect(
    () => () => {
      recorderRef.current?.cancel()
      cancelSpeech()
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    },
    []
  )

  const playNative = useCallback(async () => {
    pulse()
    setBusy(true)
    await speak(text, 'en-US', 1)
    setBusy(false)
  }, [text, pulse])

  const toggleRecord = useCallback(async () => {
    pulse()
    setError(null)
    if (recording) {
      try {
        const url = await recorderRef.current?.stop()
        if (url) {
          if (urlRef.current) URL.revokeObjectURL(urlRef.current)
          setAudioUrl(url)
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : 'No se pudo detener la grabación.')
      }
      setRecording(false)
      return
    }
    try {
      cancelSpeech()
      const rec = new MicRecorder()
      await rec.start()
      recorderRef.current = rec
      setRecording(true)
    } catch {
      setError('No se pudo acceder al micrófono. Revisa los permisos de Windows (Configuración > Privacidad > Micrófono).')
    }
  }, [recording, pulse])

  const compare = useCallback(async () => {
    if (!audioUrl) return
    pulse()
    setBusy(true)
    await speak(text, 'en-US', 1)
    await playAudioUrl(audioUrl)
    setBusy(false)
    setCompared(true)
    setRated(false)
  }, [audioUrl, text, pulse])

  // Atajos: R = grabar / detener, Espacio = escuchar al nativo
  useEffect(() => {
    const onRecord = () => void toggleRecord()
    const onPlay = () => void playNative()
    window.addEventListener(EVENT_RECORD, onRecord)
    window.addEventListener(EVENT_TOGGLE_PLAY, onPlay)
    return () => {
      window.removeEventListener(EVENT_RECORD, onRecord)
      window.removeEventListener(EVENT_TOGGLE_PLAY, onPlay)
    }
  }, [toggleRecord, playNative])

  return (
    <div className="space-y-5">
      <select
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setAudioUrl(null)
          setCompared(false)
        }}
        className="w-full input px-3"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {o.length > 90 ? o.slice(0, 90) + '…' : o}
          </option>
        ))}
      </select>

      <div className="card p-8 text-center">
        <p className="text-2xl font-medium leading-relaxed">{text}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={() => void playNative()}
            disabled={busy || recording}
            className="btn-secondary"
          >
            <Volume2 size={18} /> 1. Escuchar (Espacio)
          </button>
          <button
            onClick={() => void toggleRecord()}
            disabled={busy}
            className={`btn text-white ${
              recording ? 'animate-pulse bg-red-600' : 'bg-emerald-700 hover:bg-emerald-600'
            }`}
          >
            {recording ? <Square size={18} /> : <Mic size={18} />}
            {recording ? 'Detener (R)' : '2. Grabar mi voz (R)'}
          </button>
          <button
            onClick={() => void compare()}
            disabled={!audioUrl || busy || recording}
            className="btn-primary"
          >
            <Play size={18} /> 3. Comparar
          </button>
        </div>
        {error && <p className="mt-4 text-sm text-bad">{error}</p>}
        {audioUrl && !recording && <PronunciationCheck target={text} audioUrl={audioUrl} />}
        {compared && !busy && (
          <div className="mt-5">
            {rated ? (
              <p className="text-sm text-ok">¡Registrado! Sigue practicando.</p>
            ) : (
              <>
                <p className="mb-2 text-sm text-neutral-300">¿Qué tan parecido sonó a tu modelo?</p>
                <div className="flex justify-center gap-2">
                  {([
                    [1, 'Mejorable'],
                    [2, 'Bien'],
                    [3, 'Muy parecido']
                  ] as [1 | 2 | 3, string][]).map(([r, label]) => (
                    <button
                      key={r}
                      onClick={() => {
                        logShadow(text, r)
                        setRated(true)
                      }}
                      className="rounded-full border border-surface-border px-4 py-1.5 text-sm hover:bg-surface-hover"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
        {audioUrl && !error && (
          <p className="mt-4 text-xs text-neutral-500">
            «Comparar» reproduce al nativo y luego tu grabación. Fíjate en el ritmo y la entonación.
          </p>
        )}
      </div>
    </div>
  )
}

// ============================ ROLEPLAY ============================

function Roleplay() {
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id)
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0]
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: SCENARIOS[0].opening }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [voiceOn, setVoiceOn] = useState(true)
  const [listening, setListening] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const dictationRef = useRef<MicRecorder | null>(null)
  const [transcribing, setTranscribing] = useState(false)
  const endRef = useRef<HTMLDivElement | null>(null)
  const [mode, setMode] = useState<AiMode>('mock')
  const [chosenView, setChosenView] = useState<RoleplayView | null>(null)
  // Sin clave se abre primero el apartado de Gemini; con clave, el chat de la app.
  const view: RoleplayView = chosenView ?? (mode === 'mock' ? 'gemini' : 'app')

  const pulse = useActiveMinutes('speaking', loading)

  const [local, setLocal] = useState<LocalStatus | null>(null)
  const [localModel, setLocalModel] = useState('')
  // Modelo elegido, o el primero instalado.
  const model = local?.models.includes(localModel) ? localModel : (local?.models[0] ?? '')
  const localReady = view !== 'local' || model !== ''

  const checkLocal = useCallback(() => {
    setLocal(null)
    void getLocalStatus().then(setLocal)
  }, [])

  useEffect(() => {
    if (view === 'local') checkLocal()
  }, [view, checkLocal])

  useEffect(() => {
    void getAiMode().then(setMode)
  }, [])

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  useEffect(
    () => () => {
      dictationRef.current?.cancel()
      cancelSpeech()
    },
    []
  )

  const reset = (id: string) => {
    const sc = SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0]
    cancelSpeech()
    setScenarioId(id)
    setMessages([{ role: 'assistant', content: sc.opening }])
    setNotice(null)
  }

  const openInGemini = async () => {
    pulse()
    try {
      const prompt = buildGeminiPrompt(scenario)
      if (window.electronAPI) await window.electronAPI.copyText(prompt)
      else await navigator.clipboard.writeText(prompt)
    } catch {
      setNotice('No se pudieron copiar las instrucciones. Inténtalo de nuevo.')
      return
    }
    setNotice('Instrucciones copiadas. Pégalas en Gemini con Ctrl+V y pulsa Enter.')
    window.open('https://gemini.google.com/app', '_blank')
  }

  const send = async () => {
    const content = input.trim()
    if (!content || loading || !localReady) return
    pulse()
    const next: ChatMessage[] = [...messages, { role: 'user', content }]
    setMessages(next)
    setInput('')
    setLoading(true)
    setNotice(null)
    let reply: string
    try {
      reply =
        view === 'local'
          ? await chatLocal(model, next, scenario)
          : await chat(next, scenario)
    } catch (e) {
      reply = 'Sorry, I had a problem. Can you say that again?'
      setNotice(`No se pudo contactar a la IA (${e instanceof Error ? e.message : 'error'}).`)
    }
    setMessages([...next, { role: 'assistant', content: reply }])
    setLoading(false)
    if (voiceOn) void speak(reply.replace(/\([^)]*\)/g, ''), 'en-US', 0.9)
  }

  // El dictado graba el micrófono y lo transcribe con Whisper en este PC (solo inglés).
  const toggleDictation = async () => {
    setNotice(null)
    if (listening) {
      setListening(false)
      setTranscribing(true)
      try {
        const url = await dictationRef.current?.stop()
        dictationRef.current = null
        if (url) {
          const audio = await toMono16k(url)
          URL.revokeObjectURL(url)
          const r = await window.electronAPI!.stt.transcribe(audio)
          if (!r.ok) setNotice(`No se pudo transcribir: ${r.error}`)
          else if (r.text) setInput((cur) => (cur ? cur + ' ' : '') + r.text)
          else setNotice('No se entendió nada. Inténtalo otra vez.')
        }
      } catch {
        setNotice('No se pudo leer la grabación.')
      }
      setTranscribing(false)
      return
    }
    try {
      cancelSpeech()
      const rec = new MicRecorder()
      await rec.start()
      dictationRef.current = rec
      setListening(true)
    } catch {
      setNotice('No se pudo acceder al micrófono. Revisa los permisos de Windows (Configuración > Privacidad > Micrófono).')
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-3 grid grid-cols-3 gap-2">
        {([
          ['app', 'Chat en la app', 'Usa tu clave API'],
          ['local', 'IA local', 'En tu PC, sin internet'],
          ['gemini', 'En la app de Gemini', 'Sin clave API']
        ] as [RoleplayView, string, string][]).map(([id, title, hint]) => (
          <button
            key={id}
            onClick={() => {
              cancelSpeech()
              dictationRef.current?.cancel()
              setListening(false)
              setNotice(null)
              setChosenView(id)
            }}
            className={`rounded-xl border px-4 py-2 text-left ${
              view === id ? 'border-accent bg-surface-hover' : 'border-surface-border text-neutral-400'
            }`}
          >
            <span className="block text-sm font-medium">{title}</span>
            <span className="block text-xs text-neutral-500">{hint}</span>
          </button>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select
          value={scenarioId}
          onChange={(e) => reset(e.target.value)}
          className="input px-3"
        >
          {SCENARIOS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title}
            </option>
          ))}
        </select>
        {view !== 'gemini' && (
          <>
            <span className="flex items-center gap-1.5 text-xs text-neutral-500">
              <Bot size={14} /> {view === 'app' ? aiModeLabel(mode) : 'Ollama'}
            </span>
            {view === 'local' && model && (
              <select
                value={model}
                onChange={(e) => setLocalModel(e.target.value)}
                title="Modelo local"
                className="rounded-md border border-surface-border bg-surface-card px-2 py-1.5 text-xs outline-none focus:border-accent"
              >
                {local?.models.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            )}
            <button
              onClick={() => {
                cancelSpeech()
                setVoiceOn((v) => !v)
              }}
              title="Leer respuestas en voz alta"
              className="btn-icon ml-auto border border-surface-border"
            >
              {voiceOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          </>
        )}
      </div>

      {view === 'gemini' ? (
        <div className="card p-6">
          <ol className="list-decimal space-y-2 pl-5 text-sm text-neutral-300">
            <li>Pulsa el botón: copia las instrucciones del escenario y abre Gemini en tu navegador.</li>
            <li>En Gemini, pega con Ctrl+V y pulsa Enter.</li>
            <li>Practica allí, escribiendo o por voz.</li>
          </ol>
          <button
            onClick={() => void openInGemini()}
            className="btn-primary mt-5"
          >
            <ExternalLink size={16} /> Copiar y abrir Gemini
          </button>
          {notice && <p className="mt-3 text-xs text-warn">{notice}</p>}
          <p className="mt-4 text-xs text-neutral-500">
            Esta conversación ocurre fuera de FluentFast y no cuenta en tu progreso.
          </p>
        </div>
      ) : (
        <>
          {view === 'local' && !model && (
            <div className="mb-3 select-text rounded-md border border-surface-border px-3 py-2 text-xs text-neutral-400">
              {local === null ? (
                <p>Buscando Ollama…</p>
              ) : (
                <>
                  {local.running ? (
                    <p>Ollama está abierto, pero no tiene modelos. En PowerShell ejecuta: ollama pull gemma3:4b</p>
                  ) : (
                    <p>
                      No encuentro Ollama. Instálalo desde{' '}
                      <button onClick={() => window.open('https://ollama.com/download', '_blank')} className="underline">
                        ollama.com/download
                      </button>
                      , ábrelo y ejecuta en PowerShell: ollama pull gemma3:4b
                    </p>
                  )}
                  <button onClick={checkLocal} className="mt-2 rounded-full border border-surface-border px-3 py-1 hover:bg-surface-hover">
                    Volver a comprobar
                  </button>
                </>
              )}
            </div>
          )}
          {view === 'app' && mode === 'mock' && (
            <p className="mb-3 select-text rounded-md border border-surface-border px-3 py-2 text-xs text-neutral-400">
              No hay clave configurada: las respuestas son simuladas. Para usar la IA, añade tu clave en
              Ajustes (abajo a la izquierda).
            </p>
          )}
          <div className="mb-3 min-h-[10rem] flex-1 space-y-3 overflow-y-auto card p-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] select-text rounded-2xl px-4 py-2.5 text-base ${
                    m.role === 'user' ? 'bg-accent-strong text-white' : 'bg-surface-hover'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && <div className="text-sm text-neutral-500">Escribiendo…</div>}
            <div ref={endRef} />
          </div>

          {(listening || transcribing) && (
            <p role="status" className="mb-2 text-xs text-accent">
              {listening ? 'Grabando… pulsa otra vez el micrófono para terminar.' : 'Transcribiendo…'}
            </p>
          )}
          {notice && <p className="mb-2 text-xs text-warn">{notice}</p>}

          <form
            onSubmit={(e) => {
              e.preventDefault()
              void send()
            }}
            className="flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe en inglés. Si te bloqueas, mezcla español…"
              className="input flex-1"
            />
            {window.electronAPI && (
              <button
                type="button"
                onClick={() => void toggleDictation()}
            disabled={transcribing}
                title={listening ? 'Terminar de dictar' : 'Dictar en inglés'}
                className={`rounded-md border border-surface-border px-3 ${listening ? 'bg-red-600 text-white' : 'hover:bg-surface-hover'}`}
              >
                {listening ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
            )}
            <button
              type="submit"
              disabled={loading || !input.trim() || !localReady}
              className="btn-primary"
            >
              <Send size={16} /> Enviar
            </button>
          </form>
        </>
      )}
    </div>
  )
}
