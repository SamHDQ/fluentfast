import { app } from 'electron'
import fs from 'node:fs'
import path from 'node:path'
import { autoUpdater } from 'electron-updater'

/** Escribe el resultado de las actualizaciones en %APPDATA%\FluentFast\update.log */
function log(message: string): void {
  try {
    const file = path.join(app.getPath('userData'), 'update.log')
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.appendFileSync(file, `${new Date().toISOString()} ${message}\n`, 'utf-8')
  } catch {
    /* el registro nunca debe romper la app */
  }
}

export type UpdateState = 'idle' | 'checking' | 'latest' | 'downloading' | 'ready' | 'error'

export interface UpdateInfo {
  auto: boolean
  supported: boolean
  state: UpdateState
  version: string
}

let state: UpdateState = 'idle'
let version = ''
let wired = false

const prefsFile = () => path.join(app.getPath('userData'), 'update-prefs.json')

function autoEnabled(): boolean {
  try {
    return JSON.parse(fs.readFileSync(prefsFile(), 'utf-8')).auto !== false
  } catch {
    return true // activado mientras no se diga lo contrario
  }
}

const supported = () => app.isPackaged && !app.commandLine.hasSwitch('no-updates')

export function updateInfo(): UpdateInfo {
  return { auto: autoEnabled(), supported: supported(), state, version }
}

export function setAutoUpdate(auto: boolean): UpdateInfo {
  fs.mkdirSync(path.dirname(prefsFile()), { recursive: true })
  fs.writeFileSync(prefsFile(), JSON.stringify({ auto }), 'utf-8')
  autoUpdater.autoInstallOnAppQuit = auto
  return updateInfo()
}

function wire(): void {
  if (wired) return
  wired = true
  const set = (next: UpdateState, message: string, v?: string) => {
    state = next
    if (v) version = v
    log(message)
  }
  autoUpdater.on('checking-for-update', () => set('checking', 'buscando actualizaciones'))
  autoUpdater.on('update-available', (i) => set('downloading', `disponible ${i.version}`, i.version))
  autoUpdater.on('update-not-available', (i) => set('latest', `sin novedades (última: ${i.version})`))
  autoUpdater.on('update-downloaded', (i) => set('ready', `descargada ${i.version}`, i.version))
  autoUpdater.on('error', (e) => set('error', `error: ${e.message}`))
}

/**
 * Busca una versión nueva en GitHub Releases. Si la hay, se descarga en segundo
 * plano y se avisa con una notificación de Windows.
 */
export async function checkForUpdates(): Promise<UpdateInfo> {
  if (!supported()) return updateInfo()
  wire()
  autoUpdater.autoInstallOnAppQuit = autoEnabled()
  // Sin conexión o sin release: se registra y la app sigue igual.
  await autoUpdater.checkForUpdatesAndNotify().catch((e: Error) => {
    state = 'error'
    log(`error: ${e.message}`)
  })
  return updateInfo()
}

/** Cierra la app e instala la versión ya descargada. */
export function installUpdate(): void {
  if (state === 'ready') autoUpdater.quitAndInstall(true, true)
}

/** Al abrir la app, solo si las actualizaciones automáticas están activadas. */
export function startAutoUpdates(): void {
  if (autoEnabled()) void checkForUpdates()
}
