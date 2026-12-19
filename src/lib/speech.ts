export type SpeechLang = 'en-US' | 'es-ES'

const synth: SpeechSynthesis | null =
  typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null

let voices: SpeechSynthesisVoice[] = []
if (synth) {
  voices = synth.getVoices()
  synth.addEventListener('voiceschanged', () => {
    voices = synth.getVoices()
  })
}

function pickVoice(lang: SpeechLang): SpeechSynthesisVoice | undefined {
  const prefix = lang.slice(0, 2)
  return voices.find((v) => v.lang === lang) ?? voices.find((v) => v.lang.startsWith(prefix))
}

let speedFactor = 1

/** Velocidad elegida en Ajustes; multiplica la de cada lectura. */
export function setSpeechSpeed(factor: number): void {
  speedFactor = factor
}

export function isSpeechSupported(): boolean {
  return synth !== null
}

/** Lee un texto con la voz nativa de Windows (offline). Se resuelve al terminar o al cancelarse. */
export function speak(text: string, lang: SpeechLang, rate = 1): Promise<void> {
  return new Promise((resolve) => {
    if (!synth) {
      resolve()
      return
    }
    const u = new SpeechSynthesisUtterance(text)
    u.lang = lang
    u.rate = rate * speedFactor
    const voice = pickVoice(lang)
    if (voice) u.voice = voice
    u.onend = () => resolve()
    u.onerror = () => resolve()
    synth.speak(u)
  })
}

export function cancelSpeech(): void {
  synth?.cancel()
}

let voiceListPromise: Promise<string[]> | null = null

/** Voces instaladas en el sistema ("es-MX|Nombre"). Vacío si no se pueden consultar. */
export function getInstalledVoices(): Promise<string[]> {
  if (!voiceListPromise) {
    const viaMain = window.electronAPI?.tts?.voices()
    voiceListPromise = (
      viaMain ?? Promise.resolve(voices.map((v) => `${v.lang}|${v.name}`))
    ).catch(() => [])
  }
  return voiceListPromise
}

/** true / false si se sabe; null si no se pudo consultar la lista de voces. */
export async function hasVoiceFor(prefix: 'es' | 'en'): Promise<boolean | null> {
  const list = await getInstalledVoices()
  if (list.length === 0) return null
  return list.some((v) => v.toLowerCase().startsWith(prefix))
}

/** Espera `ms` milisegundos. */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
