import { app } from 'electron'
import path from 'node:path'

export type SttResult = { ok: true; text: string } | { ok: false; error: string }

type Transcriber = (audio: Float32Array) => Promise<{ text: string }>

const MODEL = 'Xenova/whisper-tiny.en'
const MAX_SAMPLES = 16000 * 30 // Whisper procesa como máximo 30 s por bloque

let loading: Promise<Transcriber> | null = null

async function load(onProgress: (percent: number) => void): Promise<Transcriber> {
  const { pipeline, env } = await import('@huggingface/transformers')
  env.cacheDir = process.env.FF_MODEL_DIR || path.join(app.getPath('userData'), 'models')
  const asr = await pipeline('automatic-speech-recognition', MODEL, {
    dtype: 'q8',
    progress_callback: (p: { status: string; file?: string; progress?: number }) => {
      // El decodificador es el archivo más grande: su avance representa la descarga.
      if (p.status === 'progress' && p.file?.includes('decoder')) {
        onProgress(Math.round(p.progress ?? 0))
      }
    }
  })
  return asr as unknown as Transcriber
}

/**
 * Transcribe audio en inglés (mono, 16 kHz) con Whisper en el propio PC.
 * La primera vez descarga el modelo (~40 MB) de Hugging Face.
 */
export async function transcribe(
  audio: Float32Array,
  onProgress: (percent: number) => void
): Promise<SttResult> {
  if (!(audio instanceof Float32Array) || audio.length === 0 || audio.length > MAX_SAMPLES) {
    return { ok: false, error: 'Audio inválido o de más de 30 segundos.' }
  }
  try {
    if (!loading) loading = load(onProgress)
    const asr = await loading
    const out = await asr(audio)
    return { ok: true, text: out.text.trim() }
  } catch (e) {
    loading = null // permite reintentar (p. ej. si no había internet)
    return { ok: false, error: e instanceof Error ? e.message : 'Error desconocido' }
  }
}
