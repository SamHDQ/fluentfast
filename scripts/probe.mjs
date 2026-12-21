// Comprobaciones de la app empaquetada mediante el protocolo de depuración (CDP).
// Lo lanza scripts/hidden-test.ps1; variables: FF_DEBUG_PORT, FF_SCREENSHOT_DIR.
import fs from 'node:fs'
import path from 'node:path'

const PORT = process.env.FF_DEBUG_PORT || '9333'
const SHOT_DIR = process.env.FF_SCREENSHOT_DIR
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let page
for (let i = 0; i < 40 && !page; i++) {
  try {
    const targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()
    page = targets.find((t) => t.type === 'page')
  } catch {
    /* la app aún arranca */
  }
  if (!page) await sleep(500)
}
if (!page) {
  console.log('FAIL  la app no abrió una página de depuración')
  process.exit(1)
}

const ws = new WebSocket(page.webSocketDebuggerUrl)
await new Promise((r) => (ws.onopen = r))
let nextId = 0
const waiting = new Map()
const issues = []
ws.onmessage = (m) => {
  const d = JSON.parse(m.data)
  if (d.id && waiting.has(d.id)) {
    waiting.get(d.id)(d)
    waiting.delete(d.id)
  } else if (d.method === 'Runtime.exceptionThrown') {
    issues.push('excepción: ' + (d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text))
  } else if (d.method === 'Log.entryAdded' && ['error', 'warning'].includes(d.params.entry.level)) {
    issues.push(`log ${d.params.entry.level}: ${d.params.entry.text}`)
  } else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') {
    issues.push('console.error: ' + d.params.args.map((a) => a.value ?? a.description).join(' '))
  }
}
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const id = ++nextId
    waiting.set(id, resolve)
    ws.send(JSON.stringify({ id, method, params }))
  })
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
  if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description ?? 'error')
  return r.result.result.value
}
const click = (selectorText, scope = 'button') =>
  ev(`(() => { const b=[...document.querySelectorAll('${scope}')].find(x=>x.innerText.trim()===${JSON.stringify(selectorText)}); if(!b) return false; b.click(); return true })()`)

await send('Runtime.enable')
await send('Log.enable')
await send('Page.enable')
await sleep(2000)

let failed = 0
const check = (name, ok, detail = '') => {
  if (!ok) failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  -> ' + detail : ''}`)
}
const shot = async (name) => {
  if (!SHOT_DIR) return
  try {
    fs.mkdirSync(SHOT_DIR, { recursive: true })
    // En el escritorio oculto la captura a veces no responde: no bloquear la prueba.
    const r = await Promise.race([send('Page.captureScreenshot', { format: 'png' }), sleep(5000).then(() => ({}))])
    if (r.result?.data) fs.writeFileSync(path.join(SHOT_DIR, name + '.png'), Buffer.from(r.result.data, 'base64'))
  } catch {
    /* las capturas son opcionales */
  }
}

// --- Arranque y puente seguro ---
check('Título de la ventana', (await ev('document.title')) === 'FluentFast')
check('electronAPI expuesto', await ev('!!window.electronAPI'))
const info = await ev('window.electronAPI.appInfo()')
check('Versión y plataforma', !!info.version && info.platform === 'win32', `v${info.version}`)
check('Sin Node en el renderer', (await ev("typeof require === 'undefined' && typeof process === 'undefined'")) === true)
const csp = await ev("document.querySelector('meta[http-equiv=Content-Security-Policy]')?.content ?? ''")
check('CSP activa', csp.includes("script-src 'self'"))

// --- Guardado local ---
const rt = await ev("(async()=>{await window.electronAPI.storage.set('t','ok');const v=await window.electronAPI.storage.get('t');await window.electronAPI.storage.remove('t');return v})()")
check('Guardado en archivo JSON (ida y vuelta)', rt === 'ok')

// --- Navegación por las 6 pantallas ---
const pages = { Hoy: 'Hoy', Oído: 'Entrenamiento de Oído', Frases: 'Frases y Conectores', Hablar: 'Gimnasio de Habla', Importar: 'Importar contenido real', 'Mi mazo': 'Mi mazo', Ajustes: 'Ajustes' }
for (const [nav, title] of Object.entries(pages)) {
  await click(nav, 'nav button')
  await sleep(350)
  const h1 = await ev("document.querySelector('main h1')?.innerText ?? ''")
  check(`Pantalla ${nav}`, h1 === title, h1)
  await shot('pantalla-' + nav.replace(/\s+/g, '-'))
}

// --- Límite de tarjetas nuevas por sesión ---
await click('Frases', 'nav button')
await sleep(300)
check('Repaso limita a 15 frases nuevas', (await ev("document.querySelector('main').innerText.includes('15 por repasar')")) === true)

// --- Ajustes (perfil temporal: la clave falsa no toca la real) ---
await click('Ajustes', 'nav button')
await sleep(300)
await click('Claro', 'main button')
await sleep(500)
check('Tema claro aplicado', (await ev('document.documentElement.dataset.theme')) === 'light')
await shot('ajustes-claro')
await click('Oscuro', 'main button')
await click('Grande', 'main button')
await sleep(300)
check('Tamaño de letra grande', (await ev("getComputedStyle(document.documentElement).fontSize")) === '18px')
await click('Normal', 'main button')
const keys = await ev(`(async()=>{const c=window.electronAPI.config;const a=await c.save({geminiKey:'clave-falsa'});const b=await c.get();const m=await window.electronAPI.ai.mode();const bad=await c.save({geminiKey:'con espacios'});await c.save({geminiKey:''});const d=await c.get();return JSON.stringify({a:a.ok,b:b.hasGemini,m,bad:bad.ok,d:d.hasGemini,leak:JSON.stringify(b).includes('clave-falsa')})})()`)
check('Ajustes: guardar y borrar clave sin exponerla', keys === '{"a":true,"b":true,"m":"gemini","bad":false,"d":false,"leak":false}', keys)

const inSection = (title, label) =>
  ev(`(()=>{const s=[...document.querySelectorAll('main section')].find(x=>x.querySelector('h2')?.innerText.trim()===${JSON.stringify(title)});const b=[...(s?.querySelectorAll('button')??[])].find(x=>x.innerText.trim()===${JSON.stringify(label)});b?.click();return !!b})()`)

// --- Actualizaciones ---
await inSection('Actualizaciones', 'Desactivado')
await sleep(400)
check('Actualización automática se puede desactivar', (await ev('window.electronAPI.updates.info().then(i=>i.auto)')) === false)
await inSection('Actualizaciones', 'Activado')
await sleep(400)
check('Actualización automática se puede activar', (await ev('window.electronAPI.updates.info().then(i=>i.auto)')) === true)

// --- Flujo: importar, clic en palabra y guardar en el mazo ---
await click('Importar', 'nav button')
await sleep(300)
await ev(`(() => { const t=document.querySelector('textarea'); const set=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set; set.call(t,'Welcome back, everyone. Today we are going to play a new game!'); t.dispatchEvent(new Event('input',{bubbles:true})) })()`)
await click('Crear lección')
await sleep(400)
check('Importador crea la lección', (await ev("document.querySelectorAll('main ol li').length")) === 2)
await ev("[...document.querySelectorAll('main ol li span')].find(s=>s.innerText==='welcome' || s.innerText==='Welcome')?.click()")
await sleep(500)
check('Clic en palabra muestra traducción', (await ev("document.body.innerText.includes('bienvenido')")) === true)
await click('Guardar en mi mazo')
await sleep(300)
await click('Mi mazo', 'nav button')
await sleep(300)
check('Palabra guardada aparece en Mi mazo', (await ev("document.querySelector('main').innerText.includes('bienvenido')")) === true)

// --- Roleplay en modo simulado (Spanglish) ---
await click('Hablar', 'nav button')
await sleep(300)
await click('Roleplay con IA')
await sleep(300)
await ev("[...document.querySelectorAll('main button')].find(b=>b.innerText.startsWith('Chat en la app'))?.click()")
await sleep(300)
await ev(`(() => { const i=document.querySelector('main input'); const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(i,'I need to buy a cargador'); i.dispatchEvent(new Event('input',{bubbles:true})) })()`)
// Silenciar la lectura en voz alta de las respuestas para que la prueba no suene.
await ev("document.querySelector('button[title=\"Leer respuestas en voz alta\"]')?.click()")
await click('Enviar')
await sleep(1500)
const reply = await ev('document.querySelector("main").innerText')
check('Salvavidas Spanglish traduce (cargador = charger)', reply.includes('cargador = charger'))
await shot('roleplay')

// --- Voz y micrófono ---
const voices = await ev('window.electronAPI.tts.voices()')
check('Voces de Windows detectadas', Array.isArray(voices) && voices.length > 0, voices.join(', '))
check('Micrófono concedido', (await ev("navigator.mediaDevices.getUserMedia({audio:true}).then(s=>{s.getTracks().forEach(t=>t.stop());return true}).catch(()=>false)")) === true)
const tts = await ev("new Promise(r=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance('test');u.volume=0;const t=Date.now();u.onend=()=>r('ok '+(Date.now()-t)+'ms');u.onerror=e=>r('error '+e.error);speechSynthesis.speak(u);setTimeout(()=>r('timeout (speaking='+speechSynthesis.speaking+')'),6000)})")
check('Síntesis de voz arranca', String(tts).startsWith('ok'), tts)

// --- Reconocimiento de voz (opcional: FF_TEST_WAV, WAV PCM mono 16 kHz) ---
if (process.env.FF_TEST_WAV) {
  const buf = fs.readFileSync(process.env.FF_TEST_WAV)
  const b64 = buf.subarray(buf.indexOf('data') + 8).toString('base64')
  const r = await ev(`(async()=>{const bin=atob('${b64}');const u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);const s=new Int16Array(u.buffer);return window.electronAPI.stt.transcribe(Float32Array.from(s,v=>v/32768))})()`)
  check('Whisper transcribe el audio de prueba', r.ok && /figure it out/i.test(r.text), r.ok ? r.text : r.error)
}

// --- Shadowing completo: grabar, evaluar y puntuar (solo con micrófono falso) ---
if (process.env.FF_TEST_WAV) {
  await click('Hoy', 'nav button')
  await click('Hablar', 'nav button')
  await sleep(300)
  await click('2. Grabar mi voz (R)')
  await sleep(3000)
  await click('Detener (R)')
  await sleep(800)
  await click('Evaluar pronunciación')
  let text = ''
  for (let i = 0; i < 60 && !/Se entendió|No se pudo/.test(text); i++) {
    await sleep(500)
    text = await ev("document.querySelector('main').innerText")
  }
  const score = text.match(/(\d+)%/)?.[1]
  const heard = text.match(/Se entendió: «([^»]*)»/)?.[1]
  check('Shadowing: grabación evaluada con puntuación', Number(score) >= 60, `${score}% «${heard}»`)
  await shot('pronunciacion')
}

// --- Practicar en Gemini (opcional: FF_TEST_CLIPBOARD, escribe en el portapapeles real) ---
if (process.env.FF_TEST_CLIPBOARD) {
  await send('Emulation.setFocusEmulationEnabled', { enabled: true })
  await click('Hoy', 'nav button')
  await click('Hablar', 'nav button')
  await click('Roleplay con IA')
  await sleep(300)
  // No abrir el navegador del usuario: solo se anota la dirección.
  await ev('window.open = (u) => { window.__opened = u }')
  await click('Copiar y abrir Gemini')
  await sleep(800)
  check('Gemini: avisa que copió', (await ev("document.querySelector('main').innerText.includes('Instrucciones copiadas')")) === true)
  check('Gemini: abre la web', (await ev('window.__opened')) === 'https://gemini.google.com/app')
  await shot('gemini')
}

// --- IA local y dictado ---
await click('Hoy', 'nav button')
await click('Hablar', 'nav button')
await click('Roleplay con IA')
await sleep(300)
await ev("[...document.querySelectorAll('main button')].find(b=>b.innerText.startsWith('IA local'))?.click()")
let models = 0
for (let i = 0; i < 30 && !models; i++) {
  await sleep(500)
  models = await ev("document.querySelector('select[title=\\'Modelo local\\']')?.options.length ?? 0")
}
const hasOllama = fs.existsSync(path.join(process.env.LOCALAPPDATA, 'Programs', 'Ollama', 'ollama.exe'))
if (hasOllama) check('IA local: abre Ollama y lista modelos', models > 0, `${models} modelo(s)`)
if (process.env.FF_TEST_WAV) {
  await ev("document.querySelector('button[title=\\'Dictar en inglés\\']')?.click()")
  await sleep(3000)
  await ev("document.querySelector('button[title=\\'Terminar de dictar\\']')?.click()")
  let typed = ''
  for (let i = 0; i < 60 && !typed; i++) {
    await sleep(500)
    typed = await ev("document.querySelector('main input')?.value ?? ''")
  }
  check('Dictado escribe en el chat', /figure it out/i.test(typed), typed)
}

// --- Errores de consola ---
check('Sin errores en consola', issues.length === 0, issues.slice(0, 3).join(' | '))

console.log(failed === 0 ? '\nTODO OK' : `\n${failed} comprobación(es) fallaron`)
ws.close()
process.exit(failed === 0 ? 0 : 1)
