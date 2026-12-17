import type { StateStorage } from 'zustand/middleware'

/**
 * Almacenamiento persistente para Zustand.
 * - En Electron: archivo JSON en %APPDATA%\FluentFast\fluentfast-data.json (vía IPC seguro).
 * - En navegador (fallback): localStorage.
 */
export const appStorage: StateStorage = {
  getItem: async (name) => {
    const api = window.electronAPI
    if (api) return api.storage.get(name)
    return window.localStorage.getItem(name)
  },
  setItem: async (name, value) => {
    const api = window.electronAPI
    if (api) {
      await api.storage.set(name, value)
      return
    }
    window.localStorage.setItem(name, value)
  },
  removeItem: async (name) => {
    const api = window.electronAPI
    if (api) {
      await api.storage.remove(name)
      return
    }
    window.localStorage.removeItem(name)
  }
}
