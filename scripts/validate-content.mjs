// Valida el contenido (frases y diálogos). Uso: npm run validate:content
import { build } from 'esbuild'
import { pathToFileURL } from 'node:url'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const tmp = path.join(os.tmpdir(), `ff-content-${process.pid}.mjs`)
const entry = `
export { ALL_PHRASES, DIALOGUES } from ${JSON.stringify(path.resolve('src/data/mockData.ts'))}
export { lookupWord } from ${JSON.stringify(path.resolve('src/lib/lexicon.ts'))}
`
const entryFile = path.join(os.tmpdir(), `ff-entry-${process.pid}.ts`)
fs.writeFileSync(entryFile, entry)
await build({ entryPoints: [entryFile], bundle: true, platform: 'node', format: 'esm', outfile: tmp, logLevel: 'silent' })
const { ALL_PHRASES, DIALOGUES, lookupWord } = await import(pathToFileURL(tmp).href)
fs.rmSync(tmp, { force: true })
fs.rmSync(entryFile, { force: true })

const errors = []
const warn = []

// --- Frases ---
const ids = new Set()
const texts = new Map()
for (const p of ALL_PHRASES) {
  if (ids.has(p.id)) errors.push(`id de frase repetido: ${p.id}`)
  ids.add(p.id)
  if (!p.en?.trim() || !p.es?.trim()) errors.push(`frase vacía: ${p.id}`)
  if (!p.interests?.length) errors.push(`frase sin intereses: ${p.id}`)
  const key = p.en.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z' ]/g, '').trim()
  if (texts.has(key)) warn.push(`frase repetida: "${p.en}" (${texts.get(key)} y ${p.id})`)
  else texts.set(key, p.id)
}

// --- Diálogos ---
const dIds = new Set()
let words = 0
let covered = 0
for (const d of DIALOGUES) {
  if (dIds.has(d.id)) errors.push(`id de diálogo repetido: ${d.id}`)
  dIds.add(d.id)
  if (d.lines.length < 3) errors.push(`${d.id}: pocas líneas`)
  if (d.questions.length !== 2) errors.push(`${d.id}: debe tener 2 preguntas`)
  for (const q of d.questions) {
    if (q.options.length !== 3) errors.push(`${d.id}: la pregunta "${q.question}" debe tener 3 opciones`)
    if (!(q.correctIndex >= 0 && q.correctIndex < q.options.length)) errors.push(`${d.id}: correctIndex inválido`)
  }
  for (const k of Object.keys(d.dictionary)) if (k !== k.toLowerCase()) errors.push(`${d.id}: clave no minúscula "${k}"`)
  for (const l of d.lines) {
    for (const w of l.en.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) ?? []) {
      words++
      if (lookupWord(w)) covered++
      else warn.push(`${d.id}: sin traducción local para "${w}"`)
    }
  }
}

const interestCount = {}
for (const d of DIALOGUES) interestCount[d.interest] = (interestCount[d.interest] ?? 0) + 1
const phrasesByTopic = { frecuente: 0, conector: 0 }
for (const p of ALL_PHRASES) phrasesByTopic[p.category]++

console.log(`Frases: ${ALL_PHRASES.length} (frecuentes ${phrasesByTopic.frecuente}, conectores ${phrasesByTopic.conector})`)
console.log(`Diálogos: ${DIALOGUES.length}  por interés: ${JSON.stringify(interestCount)}`)
console.log(`Palabras de diálogos con traducción local: ${covered}/${words} (${((100 * covered) / words).toFixed(1)}%)`)
if (warn.length) console.log(`\nAvisos (${warn.length}):\n  ` + warn.slice(0, 200).join('\n  ') + (warn.length > 200 ? `\n  ... y ${warn.length - 200} más` : ''))
if (errors.length) {
  console.log(`\nERRORES (${errors.length}):\n  ` + errors.join('\n  '))
  process.exit(1)
}
console.log('\nContenido válido.')
