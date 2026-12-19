// Ajustes de IA guardados en %APPDATA%\FluentFast\.env. Las claves nunca se devuelven al renderer.
import { app } from 'electron'
import fs from 'node:fs'
import path from 'node:path'

const NAMES = {
  geminiKey: 'GEMINI_API_KEY',
  claudeKey: 'ANTHROPIC_API_KEY',
  geminiModel: 'GEMINI_MODEL'
} as const

export type ConfigPatch = Partial<Record<keyof typeof NAMES, string>>

const envFile = () => path.join(app.getPath('userData'), '.env')

function readLines(): string[] {
  try {
    return fs.readFileSync(envFile(), 'utf-8').split(/\r?\n/).filter(Boolean)
  } catch {
    return []
  }
}

/** Cambia solo las líneas indicadas; un valor vacío borra la línea. */
export function saveConfig(patch: unknown): { ok: true } | { ok: false; error: string } {
  if (!patch || typeof patch !== 'object') return { ok: false, error: 'Petición inválida' }
  let lines = readLines()
  for (const [field, name] of Object.entries(NAMES)) {
    const value = (patch as Record<string, unknown>)[field]
    if (value === undefined) continue
    if (typeof value !== 'string' || /[\s"']/.test(value.trim())) {
      return { ok: false, error: 'El valor no puede tener espacios, comillas ni saltos de línea' }
    }
    lines = lines.filter((l) => !new RegExp(`^\\s*(VITE_)?${name}\\s*=`).test(l))
    if (value.trim()) lines.push(`${name}=${value.trim()}`)
  }
  try {
    fs.mkdirSync(path.dirname(envFile()), { recursive: true })
    fs.writeFileSync(envFile(), lines.join('\n') + '\n', 'utf-8')
    return { ok: true }
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : 'No se pudo guardar' }
  }
}
