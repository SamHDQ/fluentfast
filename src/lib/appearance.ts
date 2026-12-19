import { useEffect } from 'react'
import { useAppStore } from '../store/useAppStore'
import { setSpeechSpeed } from './speech'

const LIGHT = '(prefers-color-scheme: light)'

/** Aplica tema, tamaño de letra y velocidad de voz elegidos en Ajustes. */
export function useAppearance(): void {
  const { theme, textSize, voiceSpeed } = useAppStore((s) => s.settings)

  useEffect(() => setSpeechSpeed(voiceSpeed), [voiceSpeed])

  useEffect(() => {
    document.documentElement.dataset.size = textSize
  }, [textSize])

  useEffect(() => {
    const media = window.matchMedia(LIGHT)
    const apply = () => {
      const resolved = theme === 'system' ? (media.matches ? 'light' : 'dark') : theme
      document.documentElement.dataset.theme = resolved
      // Los botones de la ventana los dibuja Windows: hay que avisar al proceso principal.
      void window.electronAPI?.setWindowTheme(resolved)
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])
}
