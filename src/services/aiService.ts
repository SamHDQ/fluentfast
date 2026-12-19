import { ES_TO_EN, lookupWord } from '../lib/lexicon'

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface Scenario {
  id: string
  title: string
  opening: string
  followUps: string[]
  context: string
}

export type AiMode = 'claude' | 'gemini' | 'mock'

export const SCENARIOS: Scenario[] = [
  {
    id: 'store',
    title: 'Comprando tecnología',
    context: 'The user is in an electronics store and wants to buy something.',
    opening: 'Hi! Welcome to the store. What do you need today?',
    followUps: [
      'Nice. What color do you like?',
      'Okay. Do you want a cheap one or a good one?',
      'Great choice. Do you want to pay with cash or card?',
      'Thanks! Anything else you need?'
    ]
  },
  {
    id: 'gaming',
    title: 'Jugando con un amigo',
    context: 'The user and the AI are friends about to play an online game together.',
    opening: "Hey! Ready to play? What game do you want to play today?",
    followUps: [
      'Cool! Do you want to play with a team or alone?',
      'Nice. Is it your first time playing this game?',
      'Okay, I can help you. What is the hardest part for you?',
      'Awesome. Let us start now!'
    ]
  },
  {
    id: 'daily',
    title: 'Vida diaria',
    context: 'A casual chat about the daily life of the user.',
    opening: 'Hi! How was your day?',
    followUps: [
      'Interesting. What did you do in the morning?',
      'Nice. What do you usually eat for lunch?',
      'Sounds good. What do you do in your free time?',
      'Cool. What are your plans for tomorrow?'
    ]
  }
]

/** System prompt del tutor: compañero paciente + salvavidas Spanglish. */
export function buildSystemPrompt(scenario: Scenario): string {
  return `You are a patient English conversation partner for a Spanish-speaking beginner (A1-A2 level).
Scenario: ${scenario.context}

Rules:
- Always answer in simple English with SHORT sentences (maximum 2 short sentences, about 20 words).
- Ask ONE simple question at the end to keep the conversation going.
- The learner may mix Spanish words when they get stuck, for example: "I need to buy a... cargador".
  When you see Spanish words, give the brief translation in parentheses, like (cargador = charger),
  and continue the conversation in English without stopping the flow. Never switch the conversation to Spanish.
- If the learner makes a small mistake, naturally repeat the correct form in your answer, without lecturing and without grammar theory.
- Be warm and encouraging. Use very common words.`
}

/** Instrucciones para practicar el mismo roleplay en la app de Gemini (sin API). */
export function buildGeminiPrompt(scenario: Scenario): string {
  return `${buildSystemPrompt(scenario)}

Start the conversation now by saying exactly: "${scenario.opening}"`
}

/** Modo de IA activo (las claves viven solo en el proceso principal de Electron). */
export async function getAiMode(): Promise<AiMode> {
  const api = window.electronAPI
  if (!api) return 'mock'
  try {
    return await api.ai.mode()
  } catch {
    return 'mock'
  }
}

export function aiModeLabel(mode: AiMode): string {
  if (mode === 'claude') return 'Claude (Anthropic)'
  if (mode === 'gemini') return 'Gemini'
  return 'Modo simulado (sin API)'
}

// ---------------- Modo simulado ----------------

function tokenize(text: string): string[] {
  return text.toLowerCase().match(/[a-záéíóúüñ']+/g) ?? []
}

function mockChat(messages: ChatMessage[], scenario: Scenario): string {
  const last = [...messages].reverse().find((m) => m.role === 'user')
  const userTurns = messages.filter((m) => m.role === 'user').length
  const found: { es: string; en: string }[] = []
  if (last) {
    for (const tok of tokenize(last.content)) {
      const en = ES_TO_EN[tok]
      if (en && !found.some((f) => f.es === tok)) found.push({ es: tok, en })
    }
  }
  const follow = scenario.followUps[(userTurns - 1 + scenario.followUps.length) % scenario.followUps.length]
  if (found.length > 0) {
    const gloss = found.map((f) => `(${f.es} = ${f.en})`).join(' ')
    return `${gloss} Good! You can say "${found[0].en}". ${follow}`
  }
  return follow
}

// ---------------- API pública ----------------

async function remoteChat(
  messages: ChatMessage[],
  system: string,
  maxTokens?: number
): Promise<string> {
  const api = window.electronAPI
  if (!api) throw new Error('IA no disponible')
  const r = await api.ai.chat(messages, system, maxTokens)
  if (!r.ok) throw new Error(r.error)
  return r.text
}

export interface LocalStatus {
  running: boolean
  models: string[]
}

/** Estado de Ollama en este equipo. */
export async function getLocalStatus(): Promise<LocalStatus> {
  const api = window.electronAPI
  if (!api) return { running: false, models: [] }
  return api.local.status()
}

/** Respuesta del tutor con un modelo local (Ollama). */
export async function chatLocal(
  model: string,
  messages: ChatMessage[],
  scenario: Scenario
): Promise<string> {
  const api = window.electronAPI
  if (!api) throw new Error('IA no disponible')
  const r = await api.local.chat(model, messages, buildSystemPrompt(scenario))
  if (!r.ok) throw new Error(r.error)
  return r.text
}

/** Respuesta del tutor. Con API configurada usa Claude/Gemini; si no, modo simulado. */
export async function chat(messages: ChatMessage[], scenario: Scenario): Promise<string> {
  if ((await getAiMode()) !== 'mock') {
    return remoteChat(messages, buildSystemPrompt(scenario))
  }
  await new Promise((r) => setTimeout(r, 400))
  return mockChat(messages, scenario)
}

/** Traduce una palabra: primero el léxico local, luego la IA si está configurada. */
export async function translateWord(word: string, context?: string): Promise<string | null> {
  const local = lookupWord(word)
  if (local) return local
  if ((await getAiMode()) === 'mock') return null
  try {
    const text = await remoteChat(
      [
        {
          role: 'user',
          content: `Translate the English word "${word}" to Spanish${context ? ` as used in: "${context}"` : ''}. Max 4 words.`
        }
      ],
      'You are a concise English-Spanish dictionary. Reply only with the Spanish translation.',
      60
    )
    return text || null
  } catch {
    return null
  }
}
