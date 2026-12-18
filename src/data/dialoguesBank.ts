import type { Dialogue, Interest } from '../types'

type Line = [speaker: string, en: string, es: string]
type Q = [question: string, options: [string, string, string], correct: 0 | 1 | 2]

function dlg(
  id: string,
  title: string,
  interest: Interest,
  durationSec: number,
  lines: Line[],
  dict: string,
  questions: [Q, Q]
): Dialogue {
  const dictionary: Record<string, string> = {}
  for (const pair of dict.split(';')) {
    const [k, v] = pair.split('=')
    if (k && v) dictionary[k.trim().toLowerCase()] = v.trim()
  }
  return {
    id,
    title,
    interest,
    durationSec,
    lines: lines.map(([speaker, en, es]) => ({ speaker, en, es })),
    dictionary,
    questions: questions.map(([question, options, correctIndex]) => ({
      question,
      options: [...options],
      correctIndex
    }))
  }
}

export const BANK_DIALOGUES: Dialogue[] = [
  dlg('d07', 'En el aeropuerto', 'daily', 24, [
    ['Agent', 'Good morning. Can I see your passport, please?', 'Buenos días. ¿Puedo ver su pasaporte, por favor?'],
    ['Tom', 'Sure, here you are. I have one bag to check in.', 'Claro, aquí tiene. Tengo una maleta para documentar.'],
    ['Agent', 'Your flight leaves at ten. The gate is number twelve.', 'Su vuelo sale a las diez. La puerta es la número doce.'],
    ['Tom', 'Thank you. Where can I find a coffee shop?', 'Gracias. ¿Dónde puedo encontrar una cafetería?']
  ], 'passport=pasaporte; bag=maleta; check=documentar / revisar; flight=vuelo; leaves=sale; gate=puerta; coffee=café; shop=tienda; find=encontrar',
  [['¿A qué hora sale el vuelo?', ['A las diez', 'A las doce', 'A las dos'], 0], ['¿Qué busca Tom al final?', ['Un taxi', 'Una cafetería', 'Su pasaporte'], 1]]),

  dlg('d08', 'Reservando un hotel', 'daily', 24, [
    ['Clerk', 'Hello, welcome. Do you have a reservation?', 'Hola, bienvenido. ¿Tiene una reserva?'],
    ['Ana', 'Yes, it is under the name Ana Lopez. Two nights.', 'Sí, está a nombre de Ana López. Dos noches.'],
    ['Clerk', 'Perfect. Breakfast is included, from seven to ten.', 'Perfecto. El desayuno está incluido, de siete a diez.'],
    ['Ana', 'Great. Is there Wi-Fi in the room?', 'Genial. ¿Hay Wi-Fi en la habitación?']
  ], 'reservation=reserva; name=nombre; nights=noches; breakfast=desayuno; included=incluido; room=habitación; perfect=perfecto; under=bajo / a nombre de',
  [['¿Cuántas noches se queda Ana?', ['Una', 'Dos', 'Tres'], 1], ['¿Qué está incluido?', ['La cena', 'El desayuno', 'El taxi'], 1]]),

  dlg('d09', 'En el médico', 'daily', 24, [
    ['Doctor', 'What seems to be the problem?', '¿Cuál parece ser el problema?'],
    ['Leo', 'I have a sore throat and a little fever since yesterday.', 'Tengo dolor de garganta y un poco de fiebre desde ayer.'],
    ['Doctor', 'Take this medicine twice a day and drink a lot of water.', 'Toma esta medicina dos veces al día y bebe mucha agua.'],
    ['Leo', 'Thank you, doctor. Should I stay home?', 'Gracias, doctor. ¿Debo quedarme en casa?']
  ], 'problem=problema; sore=dolorido; throat=garganta; fever=fiebre; yesterday=ayer; medicine=medicina; twice=dos veces; drink=beber; stay=quedarse; home=casa',
  [['¿Qué síntoma tiene Leo?', ['Dolor de garganta y fiebre', 'Dolor de pierna', 'Mareo'], 0], ['¿Qué le recomienda el doctor?', ['Correr', 'Beber mucha agua', 'Dormir en el suelo'], 1]]),

  dlg('d10', 'Comprando ropa', 'daily', 22, [
    ['Clerk', 'Can I help you find something?', '¿Puedo ayudarle a encontrar algo?'],
    ['Sara', 'Yes, I am looking for a blue jacket in a medium size.', 'Sí, busco una chaqueta azul en talla mediana.'],
    ['Clerk', 'Here is one. The fitting room is over there.', 'Aquí hay una. El probador está allá.'],
    ['Sara', 'It fits well. How much is it?', 'Me queda bien. ¿Cuánto cuesta?']
  ], 'jacket=chaqueta; blue=azul; medium=mediana; size=talla; fitting=probador; fits=queda bien; much=cuánto; looking=buscando; over=allá',
  [['¿Qué busca Sara?', ['Una chaqueta azul', 'Zapatos negros', 'Un sombrero'], 0], ['¿Qué pregunta al final?', ['La hora', 'El precio', 'La talla'], 1]]),

  dlg('d11', 'Pidiendo direcciones', 'daily', 22, [
    ['Mark', 'Excuse me, how do I get to the train station?', 'Disculpa, ¿cómo llego a la estación de tren?'],
    ['Lucy', 'Go straight for two blocks and turn left at the bank.', 'Sigue derecho dos cuadras y gira a la izquierda en el banco.'],
    ['Mark', 'Is it far from here?', '¿Está lejos de aquí?'],
    ['Lucy', 'No, it is about a five minute walk.', 'No, son unos cinco minutos caminando.']
  ], 'station=estación; straight=derecho; blocks=cuadras; turn=girar; left=izquierda; bank=banco; far=lejos; walk=caminata; about=alrededor de',
  [['¿Qué busca Mark?', ['Un banco', 'La estación de tren', 'Un hotel'], 1], ['¿Cuánto tarda caminando?', ['Cinco minutos', 'Una hora', 'Veinte minutos'], 0]]),

  dlg('d12', 'Entrevista de trabajo', 'daily', 26, [
    ['Boss', 'Tell me a little about yourself.', 'Cuéntame un poco sobre ti.'],
    ['Eva', 'I am a designer with three years of experience.', 'Soy diseñadora con tres años de experiencia.'],
    ['Boss', 'Why do you want to work with us?', '¿Por qué quieres trabajar con nosotros?'],
    ['Eva', 'Because I love your projects and I want to learn more.', 'Porque me encantan sus proyectos y quiero aprender más.']
  ], 'designer=diseñadora; years=años; experience=experiencia; projects=proyectos; learn=aprender; love=amar / encantar; tell=contar; yourself=ti mismo; because=porque',
  [['¿Cuál es la profesión de Eva?', ['Doctora', 'Diseñadora', 'Maestra'], 1], ['¿Cuántos años de experiencia tiene?', ['Uno', 'Tres', 'Diez'], 1]]),

  dlg('d13', 'Mi teléfono no carga', 'tech', 24, [
    ['Ben', 'My phone is not charging. I do not know why.', 'Mi teléfono no carga. No sé por qué.'],
    ['Zoe', 'Try another cable. Maybe this one is broken.', 'Prueba con otro cable. Quizás este está roto.'],
    ['Ben', 'It works now! Thank you so much.', '¡Ya funciona! Muchas gracias.'],
    ['Zoe', 'No problem. Buy a new cable soon.', 'No hay problema. Compra un cable nuevo pronto.']
  ], 'charging=cargando; another=otro; cable=cable; maybe=quizás; broken=roto; works=funciona; soon=pronto; buy=comprar; know=saber',
  [['¿Qué problema tiene Ben?', ['Su teléfono no carga', 'Perdió su teléfono', 'No tiene internet'], 0], ['¿Qué lo soluciona?', ['Otro cable', 'Apagar el teléfono', 'Un cargador nuevo'], 0]]),

  dlg('d14', 'Problemas de internet', 'tech', 24, [
    ['Mia', 'The internet is very slow today.', 'El internet está muy lento hoy.'],
    ['Dan', 'Did you restart the router?', '¿Reiniciaste el router?'],
    ['Mia', 'Not yet. Where is the button?', 'Todavía no. ¿Dónde está el botón?'],
    ['Dan', 'It is behind the router. Wait one minute and turn it on again.', 'Está detrás del router. Espera un minuto y enciéndelo de nuevo.']
  ], 'slow=lento; restart=reiniciar; router=router; button=botón; behind=detrás; wait=esperar; minute=minuto; again=otra vez; yet=todavía',
  [['¿Cómo está el internet?', ['Muy rápido', 'Muy lento', 'No hay'], 1], ['¿Qué sugiere Dan?', ['Reiniciar el router', 'Comprar otro router', 'Llamar al técnico'], 0]]),

  dlg('d15', 'Videollamada de trabajo', 'tech', 24, [
    ['Host', 'Can everyone see my screen?', '¿Todos pueden ver mi pantalla?'],
    ['Sam', 'Yes, but your voice is cutting out.', 'Sí, pero tu voz se corta.'],
    ['Host', 'Sorry. Let me move closer to the router.', 'Perdón. Déjame acercarme al router.'],
    ['Sam', 'Much better now. Please continue.', 'Mucho mejor ahora. Por favor, continúa.']
  ], 'screen=pantalla; voice=voz; cutting=cortándose; closer=más cerca; move=mover; continue=continuar; sorry=perdón; everyone=todos; better=mejor',
  [['¿Qué problema hay al inicio?', ['No se ve la pantalla', 'La voz se corta', 'No hay sonido'], 1], ['¿Qué hace el anfitrión?', ['Se acerca al router', 'Cierra la llamada', 'Apaga la cámara'], 0]]),

  dlg('d16', 'Jugando en equipo', 'gaming', 24, [
    ['Kai', 'Enemy on the left! Watch your back!', '¡Enemigo a la izquierda! ¡Cuida tu espalda!'],
    ['Rin', 'I see him. I am out of ammo, cover me.', 'Lo veo. Me quedé sin munición, cúbreme.'],
    ['Kai', 'I got you. Reload now.', 'Te cubro. Recarga ahora.'],
    ['Rin', 'Done! Let us push together.', '¡Listo! Avancemos juntos.']
  ], 'enemy=enemigo; left=izquierda; watch=vigilar; ammo=munición; cover=cubrir; reload=recargar; push=avanzar / empujar; together=juntos; back=espalda',
  [['¿De dónde viene el enemigo?', ['De la derecha', 'De la izquierda', 'De arriba'], 1], ['¿Qué necesita Rin?', ['Munición', 'Una poción', 'Un mapa'], 0]]),

  dlg('d17', 'Eligiendo un juego', 'gaming', 22, [
    ['Dev', 'What game should we play tonight?', '¿A qué juego deberíamos jugar esta noche?'],
    ['Ally', 'Something relaxing. Maybe a farming game.', 'Algo relajante. Quizás un juego de granja.'],
    ['Dev', 'Sounds good. Is it free?', 'Suena bien. ¿Es gratis?'],
    ['Ally', 'Yes, and we can play together online.', 'Sí, y podemos jugar juntos en línea.']
  ], 'tonight=esta noche; relaxing=relajante; farming=granja / agricultura; free=gratis; online=en línea; sounds=suena; something=algo; should=deberíamos',
  [['¿Qué tipo de juego propone Ally?', ['Uno relajante', 'Uno de terror', 'Uno de carreras'], 0], ['¿Es gratis?', ['Sí', 'No', 'No lo dicen'], 0]]),

  dlg('d18', 'Ganando la partida', 'gaming', 22, [
    ['Max', 'Only one enemy left. We can do this.', 'Solo queda un enemigo. Podemos lograrlo.'],
    ['Joy', 'Stay calm. I will distract him.', 'Mantén la calma. Yo lo distraigo.'],
    ['Max', 'Now! I got him!', '¡Ahora! ¡Lo tengo!'],
    ['Joy', 'We won! That was amazing.', '¡Ganamos! Eso fue increíble.']
  ], 'left=queda / izquierda; calm=calma; distract=distraer; won=ganamos; amazing=increíble; only=solo; enemy=enemigo; stay=mantente',
  [['¿Cuántos enemigos quedan?', ['Uno', 'Tres', 'Ninguno'], 0], ['¿Cómo termina?', ['Pierden', 'Ganan', 'Se desconectan'], 1]]),

  dlg('d19', 'Ideas para un video', 'streaming', 24, [
    ['Ivy', 'What should my next video be about?', '¿De qué debería tratar mi próximo video?'],
    ['Noah', 'People love tutorials. Show them how you edit.', 'A la gente le encantan los tutoriales. Muéstrales cómo editas.'],
    ['Ivy', 'Good idea. I will record it this weekend.', 'Buena idea. Lo grabaré este fin de semana.'],
    ['Noah', 'Do not forget a good title and thumbnail.', 'No olvides un buen título y una buena miniatura.']
  ], 'video=video; tutorials=tutoriales; edit=editar; record=grabar; weekend=fin de semana; title=título; thumbnail=miniatura; idea=idea; people=gente',
  [['¿Qué sugiere Noah?', ['Un tutorial de edición', 'Un video de viaje', 'Un sorteo'], 0], ['¿Cuándo lo grabará Ivy?', ['Mañana', 'Este fin de semana', 'El lunes'], 1]]),

  dlg('d20', 'Primer directo', 'streaming', 24, [
    ['Tess', 'Hi everyone! This is my first live stream.', '¡Hola a todos! Este es mi primer directo.'],
    ['Chat', 'Welcome! We can hear you very well.', '¡Bienvenida! Te escuchamos muy bien.'],
    ['Tess', 'Thank you! I am a little nervous, to be honest.', '¡Gracias! Estoy un poco nerviosa, para ser honesta.'],
    ['Chat', 'Do not worry. You are doing great!', 'No te preocupes. ¡Lo estás haciendo genial!']
  ], 'first=primero; live=en vivo; nervous=nervioso; honest=honesto; worry=preocuparse; great=genial; hear=escuchar; little=poco; everyone=todos',
  [['¿Cómo se siente Tess?', ['Nerviosa', 'Enojada', 'Aburrida'], 0], ['¿Qué le dice el chat?', ['Que lo está haciendo genial', 'Que baje el volumen', 'Que termine'], 0]])
]
