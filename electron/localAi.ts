// IA local mediante Ollama. Solo habla con este mismo equipo (127.0.0.1).
import { app } from 'electron'
import { execFileSync, spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import type { AiMessage, AiResult } from './ai'

const BASE = 'http://127.0.0.1:11434'

export interface LocalStatus {
  running: boolean
  models: string[]
}

// ---------- Ollama solo mientras se usa FluentFast ----------

/** Solo se toca Ollama si en esta sesión se usó la IA local. */
let used = false

const prefsFile = () => path.join(app.getPath('userData'), 'ollama-prefs.json')
const ollamaDir = () => path.join(process.env.LOCALAPPDATA ?? '', 'Programs', 'Ollama')
const startupLink = () =>
  path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Startup', 'Ollama.lnk')
const linkBackup = () => path.join(ollamaDir(), 'Ollama-inicio.lnk.bak')

export function ollamaManaged(): boolean {
  try {
    return JSON.parse(fs.readFileSync(prefsFile(), 'utf-8')).managed !== false
  } catch {
    return true
  }
}

function moveFile(from: string, to: string): void {
  try {
    if (!fs.existsSync(from)) return
    fs.copyFileSync(from, to)
    fs.unlinkSync(from)
  } catch {
    /* si Windows no deja moverlo, se queda como estaba */
  }
}

export function setOllamaManaged(managed: boolean): boolean {
  fs.mkdirSync(path.dirname(prefsFile()), { recursive: true })
  fs.writeFileSync(prefsFile(), JSON.stringify({ managed }), 'utf-8')
  // Al desactivarlo, Ollama vuelve a arrancar con Windows como antes.
  if (managed) {
    if (used) moveFile(startupLink(), linkBackup())
  } else {
    moveFile(linkBackup(), startupLink())
  }
  return managed
}

/** Al cerrar FluentFast: cierra Ollama y sus procesos, y lo deja fuera del inicio de Windows. */
export function releaseOllama(): void {
  if (!used || !ollamaManaged()) return
  moveFile(startupLink(), linkBackup())
  for (const image of ['ollama app.exe', 'ollama.exe']) {
    try {
      execFileSync('taskkill', ['/IM', image, '/T', '/F'], { windowsHide: true, stdio: 'ignore', timeout: 5000 })
    } catch {
      /* no estaba abierto */
    }
  }
}

/** Si Ollama está instalado pero cerrado, arranca su servidor sin ventana y espera a que responda. */
export async function ensureOllama(): Promise<LocalStatus> {
  used = true
  if (ollamaManaged()) moveFile(startupLink(), linkBackup())
  let status = await localStatus()
  if (status.running) return status
  const exe = path.join(ollamaDir(), 'ollama.exe')
  if (!fs.existsSync(exe)) return status
  const child = spawn(exe, ['serve'], { detached: true, stdio: 'ignore', windowsHide: true })
  child.on('error', () => undefined)
  child.unref()
  for (let i = 0; i < 20 && !status.running; i++) {
    await new Promise((r) => setTimeout(r, 500))
    status = await localStatus()
  }
  return status
}

export async function localStatus(): Promise<LocalStatus> {
  try {
    const res = await fetch(`${BASE}/api/tags`, { signal: AbortSignal.timeout(2000) })
    if (!res.ok) return { running: false, models: [] }
    const data = (await res.json()) as { models?: { name: string }[] }
    // Los modelos de "embeddings" no sirven para conversar.
    const models = (data.models ?? []).map((m) => m.name).filter((n) => !/embed/i.test(n))
    return { running: true, models }
  } catch {
    return { running: false, models: [] }
  }
}

export async function localChat(
  model: string,
  messages: AiMessage[],
  system: string,
  maxTokens: number
): Promise<AiResult> {
  try {
    const res = await fetch(`${BASE}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      // La primera respuesta incluye cargar el modelo en memoria.
      signal: AbortSignal.timeout(180_000),
      body: JSON.stringify({
        model,
        stream: false,
        think: false,
        messages: [{ role: 'system', content: system }, ...messages],
        options: { num_predict: maxTokens }
      })
    })
    if (!res.ok) return { ok: false, error: `Ollama respondió ${res.status}` }
    const data = (await res.json()) as { message?: { content?: string } }
    const text = (data.message?.content ?? '').replace(/<think>[\s\S]*?<\/think>/g, '').trim()
    return text ? { ok: true, text } : { ok: false, error: 'El modelo devolvió una respuesta vacía' }
  } catch (e) {
    const slow = e instanceof Error && e.name === 'TimeoutError'
    return { ok: false, error: slow ? 'El modelo tardó demasiado' : 'Ollama no está abierto' }
  }
}
