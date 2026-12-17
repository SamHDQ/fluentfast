import type { Dialogue, Interest, Phrase } from '../types'

type Row = [en: string, es: string, interests: Interest[]]

const D: Interest[] = ['daily']
const G: Interest[] = ['gaming']
const T: Interest[] = ['tech']
const S: Interest[] = ['streaming']
const ALL: Interest[] = ['daily', 'gaming', 'tech', 'streaming']

const ROWS: Row[] = [
  // Vida diaria
  ['I got up late today.', 'Hoy me levanté tarde.', D],
  ['I have to go to work.', 'Tengo que ir a trabajar.', D],
  ['Can I ask you something?', '¿Puedo preguntarte algo?', D],
  ['I will call you later.', 'Te llamo más tarde.', D],
  ['I don’t feel like going out.', 'No tengo ganas de salir.', D],
  ['What time does it start?', '¿A qué hora empieza?', D],
  ['I’m on my way.', 'Voy en camino.', D],
  ['Sorry, I’m late.', 'Perdón, llego tarde.', D],
  ['Let me know when you’re ready.', 'Avísame cuando estés listo.', D],
  ['I’m running out of time.', 'Se me está acabando el tiempo.', D],
  ['It’s getting late.', 'Se está haciendo tarde.', D],
  ['I’m not sure about that.', 'No estoy seguro de eso.', D],
  ['That makes sense.', 'Eso tiene sentido.', D],
  ['I didn’t catch that.', 'No capté eso.', D],
  ['Could you speak more slowly?', '¿Podrías hablar más despacio?', D],
  ['How do you say this in English?', '¿Cómo se dice esto en inglés?', D],
  ['What does this word mean?', '¿Qué significa esta palabra?', D],
  ['I’m learning English.', 'Estoy aprendiendo inglés.', D],
  ['I’m getting better every day.', 'Mejoro cada día.', D],
  ['Take your time.', 'Tómate tu tiempo.', D],
  ['I’ll be right back.', 'Vuelvo enseguida.', D],
  ['Do you need any help?', '¿Necesitas ayuda?', D],
  ['It’s not a big deal.', 'No es para tanto.', D],
  ['I’m looking forward to it.', 'Tengo muchas ganas de que llegue.', D],
  ['Nice to meet you.', 'Mucho gusto en conocerte.', D],
  ['See you tomorrow.', 'Nos vemos mañana.', D],
  ['I’m hungry. Let’s eat something.', 'Tengo hambre. Comamos algo.', D],
  ['How much is it?', '¿Cuánto cuesta?', D],
  ['Can I pay by card?', '¿Puedo pagar con tarjeta?', D],
  ['Where is the bathroom?', '¿Dónde está el baño?', D],
  ['I’d like a glass of water, please.', 'Quisiera un vaso de agua, por favor.', D],
  ['I lost my keys.', 'Perdí mis llaves.', D],
  ['It’s too expensive for me.', 'Es demasiado caro para mí.', D],
  ['I’ve been waiting for an hour.', 'Llevo una hora esperando.', D],
  ['Let’s get started.', 'Empecemos.', D],
  ['Can you give me a hand?', '¿Me das una mano?', D],
  ['I’ll think about it.', 'Lo pensaré.', D],
  ['Don’t worry about it.', 'No te preocupes por eso.', D],
  ['That’s a good idea.', 'Esa es una buena idea.', D],
  ['I couldn’t agree more.', 'Estoy totalmente de acuerdo.', D],

  // Videojuegos
  ['Watch out, he’s behind you!', '¡Cuidado, está detrás de ti!', G],
  ['I’m about to die.', 'Estoy a punto de morir.', G],
  ['Let’s try again.', 'Intentémoslo otra vez.', G],
  ['Nice shot!', '¡Buen tiro!', G],
  ['That was close.', 'Estuvo cerca.', G],
  ['I keep losing this level.', 'Sigo perdiendo este nivel.', G],
  ['Can you revive me?', '¿Puedes revivirme?', G],
  ['We need a healer.', 'Necesitamos un sanador.', G],
  ['Follow me, I know the way.', 'Sígueme, conozco el camino.', G],
  ['Let me save the game first.', 'Déjame guardar la partida primero.', G],
  ['I’m stuck on this boss.', 'Estoy atascado con este jefe.', G],
  ['What’s your favorite game?', '¿Cuál es tu juego favorito?', G],
  ['The game is lagging.', 'El juego tiene lag.', G],
  ['Good game, everyone!', '¡Buena partida a todos!', G],
  ['I’ll cover you.', 'Yo te cubro.', G],
  ['We’re losing. Let’s change the plan.', 'Estamos perdiendo. Cambiemos el plan.', G],
  ['Wait for me, I’m coming.', 'Espérame, ya voy.', G],
  ['Did you unlock the new skin?', '¿Desbloqueaste la skin nueva?', G],

  // Tecnología
  ['My computer is very slow.', 'Mi computadora está muy lenta.', T],
  ['Have you tried turning it off and on again?', '¿Has probado apagarlo y volverlo a encender?', T],
  ['The update is taking forever.', 'La actualización está tardando una eternidad.', T],
  ['I need to charge my phone.', 'Necesito cargar mi teléfono.', T],
  ['The Wi-Fi isn’t working.', 'El Wi-Fi no funciona.', T],
  ['Can you share your screen?', '¿Puedes compartir tu pantalla?', T],
  ['I’ll send you the link.', 'Te envío el enlace.', T],
  ['Let me restart the app.', 'Déjame reiniciar la aplicación.', T],
  ['I forgot my password.', 'Olvidé mi contraseña.', T],
  ['It keeps crashing.', 'No deja de fallar.', T],
  ['Is there a way to fix this?', '¿Hay alguna forma de arreglar esto?', T],
  ['I just downloaded the file.', 'Acabo de descargar el archivo.', T],
  ['My storage is almost full.', 'Mi almacenamiento está casi lleno.', T],
  ['Can you hear me clearly?', '¿Me escuchas claramente?', T],
  ['Your microphone is muted.', 'Tu micrófono está silenciado.', T],

  // Streaming / Creación de contenido
  ['Don’t forget to like and subscribe.', 'No olvides dar like y suscribirte.', S],
  ['Let me know in the comments.', 'Cuéntame en los comentarios.', S],
  ['We’re live in five minutes.', 'Estamos en vivo en cinco minutos.', S],
  ['Thanks for the support, guys.', 'Gracias por el apoyo, chicos.', S],
  ['Let’s check the chat.', 'Revisemos el chat.', S],
  ['I’m editing a new video.', 'Estoy editando un video nuevo.', S],
  ['This video is sponsored by...', 'Este video está patrocinado por...', S],
  ['Welcome to the stream!', '¡Bienvenidos al stream!', S],
  ['What should we play next?', '¿A qué deberíamos jugar después?', S],
  ['The audio is out of sync.', 'El audio está desincronizado.', S],
  ['I’ll see you in the next video.', 'Los veo en el próximo video.', S],

  // Conectores extra (válidos para todos los intereses)
  ['I mean...', 'Quiero decir...', ALL],
  ['Basically...', 'Básicamente...', ALL],
  ['By the way...', 'Por cierto...', ALL],
  ['Anyway...', 'En fin... / De todos modos...', ALL],
  ['Honestly...', 'Honestamente...', ALL],
  ['Sort of...', 'Algo así...', ALL],
  ['I guess...', 'Supongo...', ALL],
  ['As far as I know...', 'Hasta donde yo sé...', ALL],
  ['The thing is...', 'La cuestión es que...', ALL],
  ['Well...', 'Bueno... / Pues...', ALL]
]

export const MORE_PHRASES: Phrase[] = ROWS.map(([en, es, interests], i) => ({
  id: `x${String(i + 1).padStart(3, '0')}`,
  en,
  es,
  category: i >= ROWS.length - 10 ? 'conector' : 'frecuente',
  interests
}))

export const MORE_DIALOGUES: Dialogue[] = [
  {
    id: 'd03',
    title: 'Pidiendo ayuda con el teléfono',
    interest: 'tech',
    durationSec: 22,
    lines: [
      { speaker: 'Sam', en: 'My phone is dead. Do you have a charger?', es: 'Mi teléfono está muerto. ¿Tienes un cargador?' },
      { speaker: 'Kate', en: 'Yes, I have one in my bag. What kind of phone is it?', es: 'Sí, tengo uno en mi bolso. ¿Qué tipo de teléfono es?' },
      { speaker: 'Sam', en: 'It is a new one, and it uses a different cable.', es: 'Es uno nuevo y usa un cable diferente.' },
      { speaker: 'Kate', en: 'No problem. I will look for the right cable for you.', es: 'No hay problema. Buscaré el cable correcto para ti.' }
    ],
    dictionary: {
      dead: 'muerto / sin batería',
      bag: 'bolso / mochila',
      kind: 'tipo',
      different: 'diferente',
      cable: 'cable',
      problem: 'problema',
      right: 'correcto',
      new: 'nuevo',
      uses: 'usa',
      look: 'buscar / mirar'
    },
    questions: [
      { question: '¿Qué necesita Sam?', options: ['Un cargador', 'Un teléfono nuevo', 'Un bolso'], correctIndex: 0 },
      { question: '¿Qué va a buscar Kate?', options: ['Su teléfono', 'El cable correcto', 'Una tienda'], correctIndex: 1 }
    ]
  },
  {
    id: 'd04',
    title: 'Pidiendo comida',
    interest: 'daily',
    durationSec: 24,
    lines: [
      { speaker: 'Waiter', en: 'Hello! Are you ready to order?', es: '¡Hola! ¿Están listos para ordenar?' },
      { speaker: 'Mia', en: 'Yes, I would like a burger and a glass of water, please.', es: 'Sí, quisiera una hamburguesa y un vaso de agua, por favor.' },
      { speaker: 'Waiter', en: 'Sure. Do you want fries with that?', es: 'Claro. ¿Quieres papas fritas con eso?' },
      { speaker: 'Mia', en: 'Yes, please. And can I pay by card?', es: 'Sí, por favor. ¿Y puedo pagar con tarjeta?' }
    ],
    dictionary: {
      order: 'ordenar / pedir',
      burger: 'hamburguesa',
      glass: 'vaso',
      water: 'agua',
      please: 'por favor',
      fries: 'papas fritas',
      pay: 'pagar',
      card: 'tarjeta',
      would: 'condicional (would like = quisiera)',
      waiter: 'mesero'
    },
    questions: [
      { question: '¿Qué pide Mia para tomar?', options: ['Un jugo', 'Un vaso de agua', 'Un café'], correctIndex: 1 },
      { question: '¿Cómo quiere pagar?', options: ['Con tarjeta', 'En efectivo', 'No quiere pagar'], correctIndex: 0 }
    ]
  },
  {
    id: 'd05',
    title: 'Un jefe difícil',
    interest: 'gaming',
    durationSec: 26,
    lines: [
      { speaker: 'Jay', en: 'I keep dying at this boss. It is so hard!', es: 'Sigo muriendo con este jefe. ¡Es muy difícil!' },
      { speaker: 'Lena', en: 'Try to stay away from him and attack when he stops.', es: 'Intenta mantenerte lejos de él y ataca cuando se detenga.' },
      { speaker: 'Jay', en: 'Okay, let me try one more time.', es: 'Vale, déjame intentarlo una vez más.' },
      { speaker: 'Lena', en: 'You did it! That was a great fight.', es: '¡Lo lograste! Fue una gran pelea.' }
    ],
    dictionary: {
      dying: 'muriendo',
      boss: 'jefe',
      hard: 'difícil',
      stay: 'quedarse',
      away: 'lejos',
      attack: 'atacar',
      stops: 'se detiene',
      fight: 'pelea',
      great: 'genial',
      more: 'más'
    },
    questions: [
      { question: '¿Cuál es el problema de Jay?', options: ['Muere contra un jefe', 'Perdió su juego', 'No tiene amigos'], correctIndex: 0 },
      { question: '¿Cómo termina?', options: ['Jay se rinde', 'Jay gana la pelea', 'Lena se va'], correctIndex: 1 }
    ]
  },
  {
    id: 'd06',
    title: 'Hablando con la audiencia',
    interest: 'streaming',
    durationSec: 24,
    lines: [
      { speaker: 'Nora', en: 'Hi chat! Thanks for coming to the stream today.', es: '¡Hola chat! Gracias por venir al stream hoy.' },
      { speaker: 'Chat', en: 'Can you play our favorite song?', es: '¿Puedes poner nuestra canción favorita?' },
      { speaker: 'Nora', en: 'Of course! But first, I need to fix my camera.', es: '¡Claro! Pero primero necesito arreglar mi cámara.' },
      { speaker: 'Nora', en: 'There we go. Now you can see me. Let us begin!', es: 'Ya está. Ahora me ven. ¡Comencemos!' }
    ],
    dictionary: {
      coming: 'viniendo',
      favorite: 'favorito',
      song: 'canción',
      course: 'curso / claro (of course)',
      camera: 'cámara',
      begin: 'comenzar',
      fix: 'arreglar',
      first: 'primero',
      stream: 'transmisión',
      thanks: 'gracias'
    },
    questions: [
      { question: '¿Qué pide el chat?', options: ['Una canción', 'Un juego nuevo', 'Un sorteo'], correctIndex: 0 },
      { question: '¿Qué arregla Nora primero?', options: ['Su micrófono', 'Su cámara', 'Su teclado'], correctIndex: 1 }
    ]
  }
]
