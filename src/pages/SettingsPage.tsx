import { useEffect, useState, type ReactNode } from 'react'
import { FolderOpen, Monitor, Moon, Sun, Volume2 } from 'lucide-react'
import PageHeader from '../components/PageHeader'
import { speak } from '../lib/speech'
import { useAppStore } from '../store/useAppStore'
import type { Settings, UpdateInfo } from '../types'

export default function SettingsPage() {
  const settings = useAppStore((s) => s.settings)
  const update = useAppStore((s) => s.updateSettings)
  const [version, setVersion] = useState('')

  useEffect(() => {
    void window.electronAPI?.appInfo().then((i) => setVersion(i.version))
  }, [])

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Ajustes" subtitle="Los cambios se guardan solos." />

      <Section title="Apariencia">
        <Row label="Tema" hint="Automático sigue el de Windows.">
          <Options<Settings['theme']>
            value={settings.theme}
            onChange={(theme) => update({ theme })}
            options={[
              ['system', <><Monitor size={16} /> Automático</>],
              ['light', <><Sun size={16} /> Claro</>],
              ['dark', <><Moon size={16} /> Oscuro</>]
            ]}
          />
        </Row>
        <Row label="Tamaño de letra">
          <Options<Settings['textSize']>
            value={settings.textSize}
            onChange={(textSize) => update({ textSize })}
            options={[
              ['normal', 'Normal'],
              ['large', 'Grande'],
              ['xlarge', 'Muy grande']
            ]}
          />
        </Row>
      </Section>

      <Section title="Voz">
        <Row label="Velocidad de lectura" hint="Se aplica a diálogos, frases y respuestas del tutor.">
          <Options<number>
            value={settings.voiceSpeed}
            onChange={(voiceSpeed) => update({ voiceSpeed })}
            options={[
              [0.8, 'Lenta'],
              [1, 'Normal'],
              [1.2, 'Rápida']
            ]}
          />
          <button onClick={() => void speak('This is how I sound. Nice to meet you!', 'en-US', 1)} className="btn-secondary">
            <Volume2 size={16} /> Probar
          </button>
        </Row>
      </Section>

      <Section title="Práctica">
        <Row label="Minutos por meta" hint="Cada día hay tres metas: Oído, Frases y Habla.">
          <Options<number>
            value={settings.goalMinutes}
            onChange={(goalMinutes) => update({ goalMinutes })}
            options={[5, 10, 15, 20].map((n) => [n, `${n} min`])}
          />
        </Row>
        <Row label="Frases nuevas por repaso">
          <Options<number>
            value={settings.newPerSession}
            onChange={(newPerSession) => update({ newPerSession })}
            options={[5, 10, 15, 25].map((n) => [n, String(n)])}
          />
        </Row>
      </Section>

      <AiSettings />

      <LocalAiSettings />

      <Updates version={version} />

      <Section title="Tus datos">
        <Row label="Carpeta de datos" hint="Tu progreso, tus claves y tus lecciones se guardan en este equipo.">
          <button onClick={() => void window.electronAPI?.openDataFolder()} className="btn-secondary">
            <FolderOpen size={16} /> Abrir carpeta
          </button>
        </Row>
      </Section>

      <p className="pb-4 text-center text-sm text-neutral-500">
        FluentFast {version} · Atajos: Espacio pausa, R graba, Alt+1 a Alt+7 cambia de pantalla
      </p>
    </div>
  )
}

function LocalAiSettings() {
  const api = window.electronAPI
  const [managed, setManaged] = useState(true)

  useEffect(() => {
    void api?.local.managed().then(setManaged)
  }, [api])

  return (
    <Section title="IA local (Ollama)">
      <Row
        label="Ollama solo con FluentFast"
        hint="Si usas la IA local, Ollama se cierra al salir de la app y no arranca con Windows. Desactívalo si usas Ollama para otras cosas."
      >
        <Options<string>
          value={managed ? 'si' : 'no'}
          onChange={(v) => void api?.local.setManaged(v === 'si').then(setManaged)}
          options={[
            ['si', 'Activado'],
            ['no', 'Desactivado']
          ]}
        />
      </Row>
    </Section>
  )
}

const UPDATE_TEXT: Record<UpdateInfo['state'], (v: string) => string> = {
  idle: () => '',
  checking: () => 'Buscando…',
  latest: () => 'Tienes la última versión.',
  downloading: (v) => `Descargando la versión ${v}…`,
  ready: (v) => `La versión ${v} está lista para instalar.`,
  error: () => 'No se pudo comprobar. Revisa tu conexión.'
}

function Updates({ version }: { version: string }) {
  const api = window.electronAPI
  const [info, setInfo] = useState<UpdateInfo | null>(null)

  // Mientras la pantalla está abierta se sigue el avance de la descarga.
  useEffect(() => {
    if (!api) return
    const read = () => void api.updates.info().then(setInfo)
    read()
    const id = window.setInterval(read, 1500)
    return () => window.clearInterval(id)
  }, [api])

  return (
    <Section title="Actualizaciones">
      <Row label="Actualizar automáticamente" hint="Descarga las versiones nuevas y las instala al cerrar la app.">
        <Options<string>
          value={info?.auto === false ? 'no' : 'si'}
          onChange={(v) => void api?.updates.setAuto(v === 'si').then(setInfo)}
          options={[
            ['si', 'Activado'],
            ['no', 'Desactivado']
          ]}
        />
      </Row>
      <Row
        label={`Versión ${version}`}
        hint={info && <span role="status">{info.supported ? UPDATE_TEXT[info.state](info.version) : 'No disponible en este modo.'}</span>}
      >
        {info?.state === 'ready' ? (
          <button onClick={() => void api?.updates.install()} className="btn-primary">
            Reiniciar e instalar
          </button>
        ) : (
          <button
            onClick={() => {
              setInfo((i) => i && { ...i, state: 'checking' })
              void api?.updates.check().then(setInfo)
            }}
            disabled={!info?.supported || info.state === 'checking' || info.state === 'downloading'}
            className="btn-secondary"
          >
            Buscar actualizaciones
          </button>
        )}
      </Row>
    </Section>
  )
}

function AiSettings() {
  const api = window.electronAPI
  const [config, setConfig] = useState<{ hasGemini: boolean; hasClaude: boolean; geminiModel: string } | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const reload = () => void api?.config.get().then(setConfig)
  useEffect(reload, [api])

  const save = async (patch: { geminiKey?: string; claudeKey?: string; geminiModel?: string }, done: string) => {
    if (!api) return
    const r = await api.config.save(patch)
    setMessage(r.ok ? done : r.error)
    reload()
  }

  return (
    <Section title="Inteligencia artificial">
      <KeyRow
        label="Clave de Gemini"
        hint={<>Gratis en <ExternalA url="https://aistudio.google.com/apikey">aistudio.google.com/apikey</ExternalA></>}
        saved={!!config?.hasGemini}
        onSave={(geminiKey) => save({ geminiKey }, geminiKey ? 'Clave de Gemini guardada.' : 'Clave de Gemini borrada.')}
      />
      <KeyRow
        label="Clave de Claude"
        hint="Opcional. Si hay dos claves, se usa Claude."
        saved={!!config?.hasClaude}
        onSave={(claudeKey) => save({ claudeKey }, claudeKey ? 'Clave de Claude guardada.' : 'Clave de Claude borrada.')}
      />
      <Row label="Modelo de Gemini" hint="El ligero responde mucho más rápido.">
        <Options<string>
          value={config?.geminiModel || 'gemini-3.5-flash-lite'}
          onChange={(geminiModel) => void save({ geminiModel }, 'Modelo cambiado.')}
          options={[
            ['gemini-3.5-flash-lite', 'Ligero (rápido)'],
            ['gemini-3.8-flash', 'Completo (lento)']
          ]}
        />
      </Row>
      {message && <p role="status" className="px-6 py-3 text-sm text-accent">{message}</p>}
    </Section>
  )
}

function KeyRow({
  label,
  hint,
  saved,
  onSave
}: {
  label: string
  hint: ReactNode
  saved: boolean
  onSave: (key: string) => Promise<void>
}) {
  const [value, setValue] = useState('')
  return (
    <Row label={label} hint={hint}>
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (value.trim()) void onSave(value.trim()).then(() => setValue(''))
        }}
      >
        <input
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-label={label}
          placeholder={saved ? 'Guardada ✓ (escribe para cambiarla)' : 'Pega tu clave'}
          autoComplete="off"
          className="input w-72"
        />
        <button type="submit" disabled={!value.trim()} className="btn-primary">
          Guardar
        </button>
        {saved && (
          <button type="button" onClick={() => void onSave('')} className="btn-secondary">
            Borrar
          </button>
        )}
      </form>
    </Row>
  )
}

function ExternalA({ url, children }: { url: string; children: ReactNode }) {
  return (
    <button type="button" onClick={() => window.open(url, '_blank')} className="text-accent underline">
      {children}
    </button>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="section-title">{title}</h2>
      <div className="card divide-y divide-surface-border">{children}</div>
    </section>
  )
}

function Row({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
      <div className="min-w-[12rem] flex-1">
        <div className="font-medium">{label}</div>
        {hint && <div className="text-sm text-neutral-400">{hint}</div>}
      </div>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  )
}

function Options<T extends string | number>({
  value,
  onChange,
  options
}: {
  value: T
  onChange: (value: T) => void
  options: [T, ReactNode][]
}) {
  return (
    <div className="segmented flex-wrap">
      {options.map(([id, label]) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={`segment flex items-center gap-2 ${value === id ? 'segment-on' : ''}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
