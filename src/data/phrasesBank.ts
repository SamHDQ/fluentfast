import type { Interest, Phrase } from '../types'

/**
 * Banco de frases. Formato por línea:  inglés | español
 * Las líneas "# tema" cambian la categoría de las siguientes.
 * Temas: daily, gaming, tech, streaming, conector
 */
const BANK = `
# daily
Good morning, how did you sleep? | Buenos días, ¿cómo dormiste?
I woke up early today. | Hoy me desperté temprano.
I need a cup of coffee. | Necesito una taza de café.
What's for breakfast? | ¿Qué hay de desayunar?
I'm going to take a shower. | Voy a darme una ducha.
Can you turn off the light? | ¿Puedes apagar la luz?
Don't forget your keys. | No olvides tus llaves.
I'm leaving in ten minutes. | Salgo en diez minutos.
I missed the bus. | Perdí el autobús.
The traffic is terrible. | El tráfico es terrible.
I'll be there in five minutes. | Llego en cinco minutos.
Where do you work? | ¿Dónde trabajas?
I work from home. | Trabajo desde casa.
I have a meeting at three. | Tengo una reunión a las tres.
Can we talk later? | ¿Podemos hablar más tarde?
I'm busy right now. | Estoy ocupado ahora mismo.
I'm free this afternoon. | Estoy libre esta tarde.
Let's have lunch together. | Almorcemos juntos.
What do you recommend? | ¿Qué me recomiendas?
I'll have the same. | Yo quiero lo mismo.
Could we have the bill, please? | ¿Nos trae la cuenta, por favor?
Keep the change. | Quédese con el cambio.
Is this seat taken? | ¿Está ocupado este asiento?
Excuse me, can I get through? | Disculpa, ¿puedo pasar?
I'm sorry, I didn't mean to. | Lo siento, no era mi intención.
It's my fault. | Es mi culpa.
No worries. | No te preocupes.
Thank you so much. | Muchas gracias.
You're welcome. | De nada.
That's very kind of you. | Es muy amable de tu parte.
How are you doing? | ¿Cómo te va?
Long time no see. | Cuánto tiempo sin verte.
What have you been up to? | ¿Qué has estado haciendo?
Nothing much. | Nada del otro mundo.
I'm doing well, thanks. | Estoy bien, gracias.
I'm a little tired. | Estoy un poco cansado.
I'm so excited! | ¡Estoy muy emocionado!
I'm really worried about it. | Estoy muy preocupado por eso.
I'm not in the mood. | No estoy de humor.
I can't wait to see you. | No puedo esperar para verte.
What do you do for fun? | ¿Qué haces para divertirte?
I like listening to music. | Me gusta escuchar música.
I usually go for a walk. | Normalmente salgo a caminar.
Do you want to grab a coffee? | ¿Quieres tomar un café?
Let's go for a drink. | Vamos por una copa.
Where are you from? | ¿De dónde eres?
I'm from Mexico. | Soy de México.
How long have you lived here? | ¿Cuánto tiempo llevas viviendo aquí?
I moved here last year. | Me mudé aquí el año pasado.
Do you speak Spanish? | ¿Hablas español?
My English is not perfect. | Mi inglés no es perfecto.
I'm still learning. | Todavía estoy aprendiendo.
Could you repeat that, please? | ¿Podrías repetir eso, por favor?
Please speak a little slower. | Por favor, habla un poco más lento.
What does that mean? | ¿Qué significa eso?
How do you spell that? | ¿Cómo se deletrea eso?
How do you pronounce this word? | ¿Cómo se pronuncia esta palabra?
I understand a little. | Entiendo un poco.
I don't understand. | No entiendo.
Can you explain it again? | ¿Puedes explicarlo otra vez?
Can you write it down? | ¿Puedes escribirlo?
I agree with you. | Estoy de acuerdo contigo.
I disagree. | No estoy de acuerdo.
That's not true. | Eso no es verdad.
You're right. | Tienes razón.
I'm not sure what to do. | No sé qué hacer.
What should I do? | ¿Qué debería hacer?
Do you have any advice? | ¿Tienes algún consejo?
I think you should try it. | Creo que deberías intentarlo.
It's worth a try. | Vale la pena intentarlo.
Why not? | ¿Por qué no?
Maybe next time. | Quizás la próxima vez.
I'd love to. | Me encantaría.
I'm afraid I can't. | Me temo que no puedo.
Let me check my schedule. | Déjame revisar mi agenda.
Can you pick me up? | ¿Puedes recogerme?
I'll drive you home. | Te llevo a casa.
How far is it? | ¿Qué tan lejos está?
Is it close to here? | ¿Está cerca de aquí?
Turn left at the corner. | Gira a la izquierda en la esquina.
Go straight ahead. | Sigue derecho.
I'm lost. | Estoy perdido.
Can you show me on the map? | ¿Puedes mostrármelo en el mapa?
Where can I buy a ticket? | ¿Dónde puedo comprar un boleto?
What time does the train leave? | ¿A qué hora sale el tren?
Is this the right platform? | ¿Es este el andén correcto?
I'd like to book a room. | Quisiera reservar una habitación.
Do you have any rooms available? | ¿Tienen habitaciones disponibles?
What time is check-out? | ¿A qué hora es la salida?
Is breakfast included? | ¿El desayuno está incluido?
I have a reservation. | Tengo una reserva.
Could I see the menu, please? | ¿Podría ver el menú, por favor?
I'm allergic to nuts. | Soy alérgico a las nueces.
Is this spicy? | ¿Esto es picante?
It's delicious. | Está delicioso.
I'm full. | Estoy lleno.
Can I get this to go? | ¿Me lo puede dar para llevar?
Do you accept credit cards? | ¿Aceptan tarjetas de crédito?
Do you have this in a bigger size? | ¿Tienen esto en una talla más grande?
Can I try it on? | ¿Me lo puedo probar?
I'm just looking, thanks. | Solo estoy mirando, gracias.
Is there a discount? | ¿Hay descuento?
I'd like to return this. | Quisiera devolver esto.
I don't feel well. | No me siento bien.
I have a headache. | Me duele la cabeza.
I need to see a doctor. | Necesito ver a un médico.
Where is the nearest pharmacy? | ¿Dónde está la farmacia más cercana?
It's an emergency. | Es una emergencia.
Please call an ambulance. | Por favor, llame a una ambulancia.
What's the weather like today? | ¿Cómo está el clima hoy?
It's going to rain. | Va a llover.
It's freezing outside. | Hace un frío helado afuera.
I'm saving money for a trip. | Estoy ahorrando dinero para un viaje.
I got a new job. | Conseguí un trabajo nuevo.
I'm studying for an exam. | Estoy estudiando para un examen.
I have a lot to do today. | Tengo mucho que hacer hoy.
Let's take a break. | Tomemos un descanso.
I'm going to bed. | Me voy a dormir.
Sweet dreams. | Dulces sueños.

# gaming
Join my party. | Únete a mi grupo.
Is the server down? | ¿Está caído el servidor?
My ping is really high. | Mi ping está muy alto.
I got disconnected. | Me desconecté.
Let's queue up together. | Entremos juntos a la cola.
Who's carrying the team? | ¿Quién está cargando al equipo?
I need more ammo. | Necesito más munición.
Cover me while I reload. | Cúbreme mientras recargo.
I'm out of health. | Me quedé sin vida.
Use a potion! | ¡Usa una poción!
Where's the objective? | ¿Dónde está el objetivo?
Push the lane. | Empuja la línea.
Stay together. | Quédense juntos.
Don't split up. | No se separen.
Enemy spotted! | ¡Enemigo avistado!
He's low on health. | Le queda poca vida.
Finish him! | ¡Acábalo!
I got the kill. | Me llevé la baja.
That was lucky. | Fue suerte.
I'm going to farm some gold. | Voy a conseguir algo de oro.
Let's level up first. | Primero subamos de nivel.
This quest is too hard. | Esta misión es demasiado difícil.
I'm missing one item. | Me falta un objeto.
Open your inventory. | Abre tu inventario.
I'll trade you this sword. | Te cambio esta espada.
That weapon is overpowered. | Esa arma está rota de lo fuerte.
They nerfed my character. | Debilitaron a mi personaje.
The game just updated. | El juego acaba de actualizarse.
I haven't played in months. | No juego desde hace meses.
This map is so big. | Este mapa es enorme.
Let's explore the cave. | Exploremos la cueva.
I found a secret room. | Encontré una habitación secreta.
Press the button to jump. | Presiona el botón para saltar.
The controls feel weird. | Los controles se sienten raros.
I prefer playing on PC. | Prefiero jugar en PC.
Do you have a controller? | ¿Tienes un control?
Turn on the voice chat. | Activa el chat de voz.
You're muted! | ¡Estás silenciado!
Say that in the chat. | Dilo en el chat.
Thanks for the revive. | Gracias por revivirme.
We won the round! | ¡Ganamos la ronda!
We lost by one point. | Perdimos por un punto.
It's a tie. | Es un empate.
One more match? | ¿Una partida más?
I have to log off now. | Tengo que desconectarme ya.
Add me as a friend. | Agrégame como amigo.
That was an amazing play! | ¡Qué jugada increíble!
I'm trying a new strategy. | Estoy probando una estrategia nueva.
Don't give up, we can still win. | No te rindas, todavía podemos ganar.
Who wants to be the leader? | ¿Quién quiere ser el líder?

# tech
My laptop won't turn on. | Mi laptop no enciende.
The screen is frozen. | La pantalla está congelada.
I need to update my software. | Necesito actualizar mi software.
Can you install this program? | ¿Puedes instalar este programa?
I'm backing up my files. | Estoy haciendo una copia de mis archivos.
I deleted it by mistake. | Lo borré por error.
Did you save the document? | ¿Guardaste el documento?
Send me the file by email. | Envíame el archivo por correo.
I didn't get your message. | No recibí tu mensaje.
Check your spam folder. | Revisa tu carpeta de spam.
Please reply as soon as possible. | Responde lo antes posible.
I'll share the folder with you. | Compartiré la carpeta contigo.
Click on the link. | Haz clic en el enlace.
Scroll down a little. | Desplázate un poco hacia abajo.
Type your username and password. | Escribe tu usuario y contraseña.
I forgot to log out. | Olvidé cerrar sesión.
Turn on two-step verification. | Activa la verificación en dos pasos.
My account was hacked. | Hackearon mi cuenta.
The app needs permission. | La aplicación necesita permiso.
Restart your computer. | Reinicia tu computadora.
The battery is almost dead. | La batería está casi muerta.
I need a faster internet connection. | Necesito una conexión a internet más rápida.
The signal is weak here. | La señal es débil aquí.
Connect to the Wi-Fi network. | Conéctate a la red Wi-Fi.
Plug it into the charger. | Conéctalo al cargador.
Which version are you using? | ¿Qué versión estás usando?
It's compatible with Windows. | Es compatible con Windows.
I'm learning how to code. | Estoy aprendiendo a programar.
There's a bug in the program. | Hay un error en el programa.
Let me fix it. | Déjame arreglarlo.
It works on my computer. | Funciona en mi computadora.
How does this feature work? | ¿Cómo funciona esta función?
Is there a tutorial? | ¿Hay un tutorial?
Can you take a screenshot? | ¿Puedes tomar una captura de pantalla?
The sound is not working. | El sonido no funciona.
Increase the brightness. | Sube el brillo.
Put your phone on silent. | Pon tu teléfono en silencio.
Download it from the official website. | Descárgalo del sitio web oficial.
Do you have a good antivirus? | ¿Tienes un buen antivirus?
My phone fell and the screen cracked. | Mi teléfono se cayó y se rompió la pantalla.
Let's try a video call. | Probemos con una videollamada.
Can you turn on your camera? | ¿Puedes encender tu cámara?
I'm having connection problems. | Tengo problemas de conexión.
You're breaking up. | Se corta tu voz.
Let me share my screen. | Déjame compartir mi pantalla.
Artificial intelligence is changing everything. | La inteligencia artificial lo está cambiando todo.
That gadget is really useful. | Ese aparato es muy útil.
I'm thinking of buying a new phone. | Estoy pensando en comprar un teléfono nuevo.
Which one has the best camera? | ¿Cuál tiene la mejor cámara?

# streaming
Hey guys, welcome back to the channel. | Hola chicos, bienvenidos de nuevo al canal.
Before we start, let me say something. | Antes de empezar, déjenme decir algo.
Today I'm going to show you something cool. | Hoy les voy a mostrar algo genial.
If you like this video, give it a thumbs up. | Si te gusta este video, dale a me gusta.
Hit the notification bell. | Activa la campanita de notificaciones.
Leave your questions in the comments. | Deja tus preguntas en los comentarios.
Let's jump right into it. | Vayamos directo al grano.
Stay tuned until the end. | Quédate hasta el final.
That's it for today. | Eso es todo por hoy.
Thanks for hanging out with me. | Gracias por pasar el rato conmigo.
Follow me on social media. | Sígueme en redes sociales.
Check the link in the description. | Revisa el enlace en la descripción.
I just hit one thousand subscribers! | ¡Acabo de llegar a mil suscriptores!
We're going live now. | Salimos en vivo ahora.
Can everyone hear me okay? | ¿Todos me escuchan bien?
The stream is lagging a bit. | El stream tiene un poco de retraso.
Let me adjust my microphone. | Déjame ajustar mi micrófono.
Chat, what do you think? | Chat, ¿qué opinan?
Thanks for the donation! | ¡Gracias por la donación!
Welcome to the new followers. | Bienvenidos a los nuevos seguidores.
Let's do a giveaway. | Hagamos un sorteo.
I'm reading your messages. | Estoy leyendo sus mensajes.
Slow down, chat, I can't read that fast. | Más despacio, chat, no puedo leer tan rápido.
Let's do a quick Q and A. | Hagamos una ronda rápida de preguntas y respuestas.
I'm going to edit this part out. | Voy a recortar esta parte en la edición.
The lighting in here is bad. | La iluminación aquí es mala.
I upload a new video every week. | Subo un video nuevo cada semana.
This took me hours to make. | Esto me tomó horas hacerlo.
What kind of content do you want to see? | ¿Qué tipo de contenido quieren ver?
Let's react to this video. | Reaccionemos a este video.
I'm sorry, I'll be right back. | Perdón, vuelvo enseguida.
We're taking a short break. | Haremos un pequeño descanso.
Don't miss the next episode. | No te pierdas el próximo episodio.
That's a great question. | Esa es una gran pregunta.
I'll answer that in the next video. | Responderé eso en el próximo video.
Thank you for all your support. | Gracias por todo su apoyo.
See you all tomorrow. | Los veo a todos mañana.

# conector
In other words... | En otras palabras...
For example... | Por ejemplo...
On the other hand... | Por otro lado...
As a matter of fact... | De hecho...
What I mean is... | Lo que quiero decir es...
Let me put it this way... | Déjame decirlo así...
If I'm not mistaken... | Si no me equivoco...
To be fair... | Para ser justos...
Come to think of it... | Ahora que lo pienso...
I was going to say... | Iba a decir...
How can I put it... | Cómo decirlo...
Sorry, what was I saying? | Perdón, ¿qué estaba diciendo?
That reminds me... | Eso me recuerda...
All things considered... | Considerándolo todo...
`

const TOPIC_INTERESTS: Record<string, Interest[]> = {
  daily: ['daily'],
  gaming: ['gaming'],
  tech: ['tech'],
  streaming: ['streaming'],
  conector: ['daily', 'gaming', 'tech', 'streaming']
}

function parse(): Phrase[] {
  const out: Phrase[] = []
  let topic = 'daily'
  for (const raw of BANK.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    if (line.startsWith('# ')) {
      topic = line.slice(2).trim()
      continue
    }
    const [en, es] = line.split(' | ')
    out.push({
      id: `y${String(out.length + 1).padStart(3, '0')}`,
      en: en.trim(),
      es: es.trim(),
      category: topic === 'conector' ? 'conector' : 'frecuente',
      interests: TOPIC_INTERESTS[topic]
    })
  }
  return out
}

export const BANK_PHRASES: Phrase[] = parse()
