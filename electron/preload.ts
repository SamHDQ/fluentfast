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
  appInfo: (): Promise<{ version: string; platform: string; dataPath: string }> =>
    ipcRenderer.invoke('app:info')
}

contextBridge.exposeInMainWorld('electronAPI', api)
