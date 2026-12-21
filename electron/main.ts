import { app, BrowserWindow, clipboard, ipcMain, session, shell } from 'electron'
import fs from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { aiChat, aiConfig, aiMode, type AiMessage } from './ai'
import { saveConfig } from './config'
import { ensureOllama, localChat, ollamaManaged, releaseOllama, setOllamaManaged } from './localAi'
import { checkForUpdates, installUpdate, setAutoUpdate, startAutoUpdates, updateInfo } from './updater'
import { transcribe } from './whisper'

const DEV_URL = process.env.VITE_DEV_SERVER_URL
const RENDERER_DIST = path.join(__dirname, '../dist')

let mainWindow: BrowserWindow | null = null

/** Archivo JSON local en %APPDATA%\FluentFast\fluentfast-data.json */
function dataFile(): string {
  return path.join(app.getPath('userData'), 'fluentfast-data.json')
}

function readAll(): Record<string, string> {
  try {
    const raw = fs.readFileSync(dataFile(), 'utf-8')
    const parsed: unknown = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {}
  } catch {
    return {}
  }
}

function writeAll(data: Record<string, string>): void {
  const file = dataFile()
  fs.mkdirSync(path.dirname(file), { recursive: true })
  const tmp = file + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(data), 'utf-8')
  fs.renameSync(tmp, file)
}

let voicesCache: string[] | null = null

/** Voces SAPI instaladas en Windows (Electron no las expone en speechSynthesis.getVoices). */
function listWindowsVoices(): Promise<string[]> {
  if (voicesCache) return Promise.resolve(voicesCache)
  if (process.platform !== 'win32') return Promise.resolve([])
  const script =
    'Add-Type -AssemblyName System.Speech; ' +
    '(New-Object System.Speech.Synthesis.SpeechSynthesizer).GetInstalledVoices() | ' +
    "ForEach-Object { $_.VoiceInfo.Culture.Name + '|' + $_.VoiceInfo.Name }"
  return new Promise((resolve) => {
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', script],
      { windowsHide: true, timeout: 15000 },
      (err, stdout) => {
        if (err) {
          resolve([])
          return
        }
        voicesCache = stdout
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean)
        resolve(voicesCache)
      }
    )
  })
}

function registerIpc(): void {
  ipcMain.handle('tts:voices', () => listWindowsVoices())
  ipcMain.handle('storage:get', (_e, key: string): string | null => {
    const data = readAll()
    return typeof data[key] === 'string' ? data[key] : null
  })
  ipcMain.handle('storage:set', (_e, key: string, value: string): boolean => {
    const data = readAll()
    data[key] = String(value)
    writeAll(data)
    return true
  })
  ipcMain.handle('storage:remove', (_e, key: string): boolean => {
    const data = readAll()
    delete data[key]
    writeAll(data)
    return true
  })
  ipcMain.handle('stt:transcribe', (e, audio: Float32Array) =>
    transcribe(audio, (percent) => {
      if (!e.sender.isDestroyed()) e.sender.send('stt:progress', percent)
    })
  )
  ipcMain.handle('ai:mode', () => aiMode())
  ipcMain.handle('ai:chat', (_e, messages: AiMessage[], system: string, maxTokens?: number) =>
    aiChat(messages, system, typeof maxTokens === 'number' ? maxTokens : 300)
  )
  // Se copia desde aquí porque navigator.clipboard falla por permisos en la app empaquetada.
  ipcMain.handle('clipboard:write', (_e, text: unknown) => {
    if (typeof text !== 'string') return false
    clipboard.writeText(text)
    return true
  })
  ipcMain.handle('local:status', () => ensureOllama())
  ipcMain.handle('local:managed', () => ollamaManaged())
  ipcMain.handle('local:setManaged', (_e, managed: unknown) => setOllamaManaged(managed === true))
  ipcMain.handle('local:chat', (_e, model: unknown, messages: AiMessage[], system: unknown) => {
    if (typeof model !== 'string' || typeof system !== 'string' || !Array.isArray(messages)) {
      return { ok: false, error: 'Petición inválida' }
    }
    return localChat(model, messages, system, 200)
  })
  ipcMain.handle('config:get', () => aiConfig())
  ipcMain.handle('config:save', (_e, patch: unknown) => saveConfig(patch))
  ipcMain.handle('app:openData', () => shell.openPath(app.getPath('userData')))
  ipcMain.handle('window:theme', (_e, theme: unknown) => {
    if (!mainWindow || (theme !== 'light' && theme !== 'dark')) return
    const light = theme === 'light'
    mainWindow.setBackgroundColor(light ? '#f5f6f8' : '#191a1e')
    mainWindow.setTitleBarOverlay({
      color: light ? '#ebecf0' : '#141518',
      symbolColor: light ? '#181a20' : '#ffffff',
      height: 36
    })
  })
  ipcMain.handle('update:info', () => updateInfo())
  ipcMain.handle('update:setAuto', (_e, auto: unknown) => setAutoUpdate(auto === true))
  ipcMain.handle('update:check', () => checkForUpdates())
  ipcMain.handle('update:install', () => installUpdate())
  ipcMain.handle('app:info', () => ({
    version: app.getVersion(),
    platform: process.platform,
    dataPath: dataFile()
  }))
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 780,
    minWidth: 960,
    minHeight: 640,
    backgroundColor: '#191a1e',
    title: 'FluentFast',
    icon: path.join(__dirname, '../build/icon.png'),
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#141518', symbolColor: '#ffffff', height: 36 },
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  })

  mainWindow.setMenuBarVisibility(false)

  // Enlaces externos se abren en el navegador, nunca dentro de la app.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) void shell.openExternal(url)
    return { action: 'deny' }
  })

  if (DEV_URL) {
    void mainWindow.loadURL(DEV_URL)
  } else {
    void mainWindow.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
    }
  })

  app.setAppUserModelId('com.fluentfast.app')

  void app.whenReady().then(() => {
    // Solo se concede el micrófono (necesario para Shadowing y Roleplay).
    session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => {
      callback(permission === 'media')
    })
    registerIpc()
    createWindow()
    startAutoUpdates()

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  })

  app.on('will-quit', releaseOllama)

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })
}
