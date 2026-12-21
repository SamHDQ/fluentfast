import { contextBridge, ipcRenderer } from 'electron'

const api = {
  storage: {
    get: (key: string): Promise<string | null> => ipcRenderer.invoke('storage:get', key),
    set: (key: string, value: string): Promise<boolean> =>
      ipcRenderer.invoke('storage:set', key, value),
    remove: (key: string): Promise<boolean> => ipcRenderer.invoke('storage:remove', key)
  },
  ai: {
    mode: (): Promise<'claude' | 'gemini' | 'mock'> => ipcRenderer.invoke('ai:mode'),
    chat: (
      messages: { role: 'user' | 'assistant'; content: string }[],
      system: string,
      maxTokens?: number
    ): Promise<{ ok: true; text: string } | { ok: false; error: string }> =>
      ipcRenderer.invoke('ai:chat', messages, system, maxTokens)
  },
  local: {
    managed: (): Promise<boolean> => ipcRenderer.invoke('local:managed'),
    setManaged: (managed: boolean): Promise<boolean> => ipcRenderer.invoke('local:setManaged', managed),
    status: (): Promise<{ running: boolean; models: string[] }> => ipcRenderer.invoke('local:status'),
    chat: (
      model: string,
      messages: { role: 'user' | 'assistant'; content: string }[],
      system: string
    ): Promise<{ ok: true; text: string } | { ok: false; error: string }> =>
      ipcRenderer.invoke('local:chat', model, messages, system)
  },
  tts: {
    voices: (): Promise<string[]> => ipcRenderer.invoke('tts:voices')
  },
  stt: {
    transcribe: (audio: Float32Array): Promise<{ ok: true; text: string } | { ok: false; error: string }> =>
      ipcRenderer.invoke('stt:transcribe', audio),
    onProgress: (callback: (percent: number) => void): (() => void) => {
      const listener = (_e: unknown, percent: number) => callback(percent)
      ipcRenderer.on('stt:progress', listener)
      return () => {
        ipcRenderer.removeListener('stt:progress', listener)
      }
    }
  },
  copyText: (text: string): Promise<boolean> => ipcRenderer.invoke('clipboard:write', text),
  config: {
    get: (): Promise<{ hasGemini: boolean; hasClaude: boolean; geminiModel: string }> =>
      ipcRenderer.invoke('config:get'),
    save: (patch: {
      geminiKey?: string
      claudeKey?: string
      geminiModel?: string
    }): Promise<{ ok: true } | { ok: false; error: string }> => ipcRenderer.invoke('config:save', patch)
  },
  openDataFolder: (): Promise<string> => ipcRenderer.invoke('app:openData'),
  setWindowTheme: (theme: 'light' | 'dark'): Promise<void> => ipcRenderer.invoke('window:theme', theme),
  updates: {
    info: () => ipcRenderer.invoke('update:info'),
    setAuto: (auto: boolean) => ipcRenderer.invoke('update:setAuto', auto),
    check: () => ipcRenderer.invoke('update:check'),
    install: () => ipcRenderer.invoke('update:install')
  },
  appInfo: (): Promise<{ version: string; platform: string; dataPath: string }> =>
    ipcRenderer.invoke('app:info')
}

contextBridge.exposeInMainWorld('electronAPI', api)
