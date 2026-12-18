import type { Dialogue, Interest, Phrase } from '../types'
import { MORE_DIALOGUES, MORE_PHRASES } from './content'
import { BANK_PHRASES } from './phrasesBank'
import { BANK_DIALOGUES } from './dialoguesBank'

export const INTERESTS: { id: Interest; label: string }[] = [
  { id: 'gaming', label: 'Videojuegos' },
  { id: 'tech', label: 'Tecnología' },
  { id: 'streaming', label: 'Streaming / Creación' },
  { id: 'daily', label: 'Vida diaria' }
]

/** 15 frases de alta frecuencia */
export const KEY_PHRASES: Phrase[] = [
  { id: 'p01', en: "I'm trying to figure it out.", es: 'Estoy intentando averiguarlo.', category: 'frecuente', interests: ['daily', 'tech', 'gaming'] },
  { id: 'p02', en: 'Can you say that again?', es: '¿Puedes repetir eso?', category: 'frecuente', interests: ['daily', 'gaming', 'streaming'] },
  { id: 'p03', en: 'I have no idea what you mean.', es: 'No tengo idea de lo que quieres decir.', category: 'frecuente', interests: ['daily'] },
  { id: 'p04', en: "It's up to you.", es: 'Depende de ti.', category: 'frecuente', interests: ['daily', 'gaming'] },
  { id: 'p05', en: 'I need to get used to it.', es: 'Necesito acostumbrarme a esto.', category: 'frecuente', interests: ['daily', 'tech'] },
  { id: 'p06', en: "Let's find out together.", es: 'Averigüémoslo juntos.', category: 'frecuente', interests: ['gaming', 'tech'] },
  { id: 'p07', en: 'I forgot to turn it on.', es: 'Olvidé encenderlo.', category: 'frecuente', interests: ['tech', 'streaming'] },
  { id: 'p08', en: 'What do you think about this?', es: '¿Qué piensas de esto?', category: 'frecuente', interests: ['daily', 'streaming'] },
  { id: 'p09', en: "I'm looking for a good game to play.", es: 'Estoy buscando un buen juego para jugar.', category: 'frecuente', interests: ['gaming'] },
  { id: 'p10', en: "It doesn't work anymore.", es: 'Ya no funciona.', category: 'frecuente', interests: ['tech', 'daily'] },
  { id: 'p11', en: 'Thanks for watching, see you next time.', es: 'Gracias por ver, nos vemos la próxima vez.', category: 'frecuente', interests: ['streaming'] },
  { id: 'p12', en: 'I can hear you, but I can’t see you.', es: 'Te escucho, pero no te veo.', category: 'frecuente', interests: ['tech', 'streaming', 'daily'] },
  { id: 'p13', en: 'Do you want to team up with me?', es: '¿Quieres hacer equipo conmigo?', category: 'frecuente', interests: ['gaming'] },
  { id: 'p14', en: 'I run out of battery all the time.', es: 'Me quedo sin batería todo el tiempo.', category: 'frecuente', interests: ['tech', 'daily'] },
  { id: 'p15', en: 'How long does it take to get there?', es: '¿Cuánto se tarda en llegar allí?', category: 'frecuente', interests: ['daily'] }
]

/** 5 conectores de supervivencia */
export const SURVIVAL_CONNECTORS: Phrase[] = [
  { id: 'c01', en: 'You know...', es: 'Sabes... (para ganar tiempo)', category: 'conector', interests: ['daily', 'gaming', 'tech', 'streaming'] },
  { id: 'c02', en: 'Actually...', es: 'En realidad... / De hecho...', category: 'conector', interests: ['daily', 'gaming', 'tech', 'streaming'] },
  { id: 'c03', en: 'To be honest...', es: 'Para ser honesto...', category: 'conector', interests: ['daily', 'gaming', 'tech', 'streaming'] },
  { id: 'c04', en: 'Kind of...', es: 'Más o menos... / Algo así...', category: 'conector', interests: ['daily', 'gaming', 'tech', 'streaming'] },
  { id: 'c05', en: 'Let me think...', es: 'Déjame pensar...', category: 'conector', interests: ['daily', 'gaming', 'tech', 'streaming'] }
]

export const ALL_PHRASES: Phrase[] = [...KEY_PHRASES, ...SURVIVAL_CONNECTORS, ...MORE_PHRASES, ...BANK_PHRASES]

/** 2 diálogos reales cortos con diccionario clicable y preguntas de comprensión */
const BASE_DIALOGUES: Dialogue[] = [
  {
    id: 'd01',
    title: 'Buscando equipo en línea',
    interest: 'gaming',
    durationSec: 22,
    lines: [
      { speaker: 'Mike', en: "Hey, are you ready to play? We're waiting for you.", es: 'Oye, ¿estás listo para jugar? Te estamos esperando.' },
      { speaker: 'Ana', en: "Almost. I'm trying to fix my microphone, it doesn't work.", es: 'Casi. Estoy intentando arreglar mi micrófono, no funciona.' },
      { speaker: 'Mike', en: 'Did you check the settings? Sometimes it is turned off.', es: '¿Revisaste la configuración? A veces está apagado.' },
      { speaker: 'Ana', en: 'You were right! Now you can hear me. Let me join the team.', es: '¡Tenías razón! Ahora me escuchas. Déjame unirme al equipo.' }
    ],
    dictionary: {
      hey: 'oye',
      are: 'eres / estás',
      you: 'tú / te',
      ready: 'listo',
      to: 'a / para',
      play: 'jugar',
      we: 'nosotros',
      waiting: 'esperando',
      for: 'para / por',
      almost: 'casi',
      trying: 'intentando',
      fix: 'arreglar',
      my: 'mi',
      microphone: 'micrófono',
      it: 'eso / ello',
      doesn: 'no (doesn\'t = does not)',
      work: 'funcionar / trabajo',
      did: 'verbo auxiliar (pasado)',
      check: 'revisar',
      the: 'el / la',
      settings: 'configuración',
      sometimes: 'a veces',
      is: 'es / está',
      turned: 'girado / puesto',
      off: 'apagado',
      right: 'correcto / razón',
      now: 'ahora',
      can: 'poder',
      hear: 'escuchar',
      me: 'me / a mí',
      let: 'dejar / permitir',
      join: 'unirse',
      team: 'equipo',
      were: 'estabas / eras',
      i: 'yo',
      m: 'soy / estoy (I\'m)',
      s: '\'s (is / posesivo)',
      t: 'n\'t (negación)',
      re: '\'re (are)'
    },
    questions: [
      {
        question: '¿Cuál es el problema de Ana?',
        options: ['Su micrófono no funciona', 'No quiere jugar', 'Perdió su juego'],
        correctIndex: 0
      },
      {
        question: '¿Qué le sugiere Mike que revise?',
        options: ['El internet', 'La configuración', 'El cable de poder'],
        correctIndex: 1
      }
    ]
  },
  {
    id: 'd02',
    title: 'Empezando un stream',
    interest: 'streaming',
    durationSec: 24,
    lines: [
      { speaker: 'Leo', en: "Welcome back, everyone. Today we're going to try a new game.", es: 'Bienvenidos de nuevo, todos. Hoy vamos a probar un juego nuevo.' },
      { speaker: 'Chat', en: "Can you turn up the volume? It's too quiet.", es: '¿Puedes subir el volumen? Está muy bajo.' },
      { speaker: 'Leo', en: 'Sure, give me a second. Is that better now?', es: 'Claro, dame un segundo. ¿Está mejor ahora?' },
      { speaker: 'Chat', en: 'Yes, much better. Thanks for listening to us!', es: '¡Sí, mucho mejor. Gracias por escucharnos!' }
    ],
    dictionary: {
      welcome: 'bienvenido',
      back: 'de vuelta',
      everyone: 'todos',
      today: 'hoy',
      we: 'nosotros',
      going: 'yendo (going to = ir a)',
      to: 'a / para',
      try: 'probar / intentar',
      a: 'un / una',
      new: 'nuevo',
      game: 'juego',
      can: 'poder',
      you: 'tú',
      turn: 'girar / poner',
      up: 'arriba',
      the: 'el / la',
      volume: 'volumen',
      it: 'eso',
      too: 'demasiado',
      quiet: 'silencioso / bajo',
      sure: 'claro / seguro',
      give: 'dar',
      me: 'me / a mí',
      second: 'segundo',
      is: 'es / está',
      that: 'eso / ese',
      better: 'mejor',
      now: 'ahora',
      yes: 'sí',
      much: 'mucho',
      thanks: 'gracias',
      for: 'para / por',
      listening: 'escuchando',
      us: 'nosotros / nos',
      re: '\'re (are)',
      s: '\'s (is)'
    },
    questions: [
      {
        question: '¿Qué pide el chat?',
        options: ['Que baje la luz', 'Que suba el volumen', 'Que cambie de juego'],
        correctIndex: 1
      },
      {
        question: '¿Cómo termina la conversación?',
        options: ['El audio sigue bajo', 'Leo se va del stream', 'El audio ya está mejor'],
        correctIndex: 2
      }
    ]
  }
]

export const DIALOGUES: Dialogue[] = [...BASE_DIALOGUES, ...MORE_DIALOGUES, ...BANK_DIALOGUES]
