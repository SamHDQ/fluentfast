// IA local mediante Ollama. Solo habla con este mismo equipo (127.0.0.1).
import type { AiMessage, AiResult } from './ai'

const BASE = 'http://127.0.0.1:11434'

export interface LocalStatus {
  running: boolean
  models: string[]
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
