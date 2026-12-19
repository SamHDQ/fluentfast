import { app } from 'electron'
import fs from 'node:fs'
import path from 'node:path'

export type AiMode = 'claude' | 'gemini' | 'mock'

export interface AiMessage {
  role: 'user' | 'assistant'
  content: string
}

export type AiResult = { ok: true; text: string } | { ok: false; error: string }

/**
 * Lee claves de (en este orden de prioridad):
 *  1. %APPDATA%\FluentFast\.env  (recomendado para la app instalada)
 *  2. .env junto al ejecutable / carpeta del proyecto (desarrollo)
 *  3. variables de entorno del sistema
 */
function loadConfig(): Record<string, string> {
  const files = [
    path.join(app.getPath('userData'), '.env'),
    path.join(process.cwd(), '.env')
  ]
  const out: Record<string, string> = {}
  for (const file of files.reverse()) {
    try {
      const raw = fs.readFileSync(file, 'utf-8')
      for (const line of raw.split(/\r?\n/)) {
        const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line)
        if (m && !line.trim().startsWith('#')) out[m[1]] = m[2].replace(/^["']|["']$/g, '')
      }
    } catch {
      /* el archivo no existe: se ignora */
    }
  }
  return out
}

function cfg(name: string): string {
  const c = loadConfig()
  return (c[name] || c['VITE_' + name] || process.env[name] || '').trim()
}

/** Qué hay configurado, sin exponer las claves. */
export function aiConfig(): { hasGemini: boolean; hasClaude: boolean; geminiModel: string } {
  return {
    hasGemini: !!cfg('GEMINI_API_KEY'),
    hasClaude: !!cfg('ANTHROPIC_API_KEY'),
    geminiModel: cfg('GEMINI_MODEL')
  }
}

export function aiMode(): AiMode {
  if (cfg('ANTHROPIC_API_KEY')) return 'claude'
  if (cfg('GEMINI_API_KEY')) return 'gemini'
  return 'mock'
}

function httpError(provider: string, status: number): Error {
  const hint =
    status === 401 || status === 403 || (status === 400 && provider === 'Gemini')
      ? 'revisa que la clave sea correcta'
      : status === 404
        ? 'el modelo configurado no existe; revisa el nombre'
        : status === 429
          ? 'llegaste al límite de uso; espera un momento'
          : status >= 500
            ? 'el servicio está fallando; prueba más tarde'
            : 'la petición fue rechazada'
  return new Error(`${provider} respondió ${status}: ${hint}`)
}

async function claude(messages: AiMessage[], system: string, maxTokens: number): Promise<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': cfg('ANTHROPIC_API_KEY'),
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: cfg('ANTHROPIC_MODEL') || 'claude-haiku-5-5',
      max_tokens: maxTokens,
      system,
      messages
    })
  })
  if (!res.ok) throw httpError('Claude', res.status)
  const data = (await res.json()) as { content: { text?: string }[] }
  return data.content.map((c) => c.text ?? '').join('').trim()
}

async function gemini(messages: AiMessage[], system: string): Promise<string> {
  const model = cfg('GEMINI_MODEL') || 'gemini-3.5-flash-lite'
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': cfg('GEMINI_API_KEY') },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: messages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        }))
      })
    }
  )
  if (!res.ok) throw httpError('Gemini', res.status)
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[]
  }
  const text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('').trim()
  if (!text) throw new Error('Gemini devolvió una respuesta vacía')
  return text
}

export async function aiChat(
  messages: AiMessage[],
  system: string,
  maxTokens = 300
): Promise<AiResult> {
  const valid =
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.every(
      (m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string'
    )
  if (!valid || typeof system !== 'string') return { ok: false, error: 'Petición inválida' }
  try {
    const mode = aiMode()
    if (mode === 'claude') return { ok: true, text: await claude(messages, system, maxTokens) }
    if (mode === 'gemini') return { ok: true, text: await gemini(messages, system) }
    return { ok: false, error: 'Sin API configurada' }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'Error desconocido' }
  }
}
