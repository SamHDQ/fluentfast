import { useCallback, useEffect, useRef } from 'react'
import { useAppStore } from './store/useAppStore'
import type { GoalId, PageId } from './types'

export const EVENT_TOGGLE_PLAY = 'ff:toggle-play'
export const EVENT_RECORD = 'ff:record'

const PAGE_ORDER: PageId[] = ['today', 'ear', 'phrases', 'speak', 'import', 'deck', 'settings']

/**
 * Atajos globales:
 *  - Espacio: pausar/reproducir (evento ff:toggle-play, lo escuchan los módulos)
 *  - R: grabar Shadowing (evento ff:record)
 *  - Alt+1..7: ir a cada sección
 */
export function useGlobalHotkeys(): void {
  const setPage = useAppStore((s) => s.setPage)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing =
        !!target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      if (typing) return

      if (e.altKey && e.key >= '1' && e.key <= '7') {
        e.preventDefault()
        setPage(PAGE_ORDER[Number(e.key) - 1])
        return
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return

      if (e.code === 'Space') {
        e.preventDefault()
        window.dispatchEvent(new CustomEvent(EVENT_TOGGLE_PLAY))
      } else if (e.key.toLowerCase() === 'r') {
        window.dispatchEvent(new CustomEvent(EVENT_RECORD))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setPage])
}

/**
 * Suma minutos reales de práctica a una meta diaria.
 * Cuenta 1 segundo por tick mientras `running` sea true o haya habido actividad
 * (pulse) en los últimos 20 s. Cada 60 s acumulados suma 1 minuto.
 */
export function useActiveMinutes(goal: GoalId, running: boolean): () => void {
  const addMinutes = useAppStore((s) => s.addMinutes)
  const runningRef = useRef(running)
  const lastPulse = useRef(0)
  const seconds = useRef(0)

  useEffect(() => {
    runningRef.current = running
  }, [running])

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.hidden) return
      if (runningRef.current || Date.now() - lastPulse.current < 20_000) {
        seconds.current += 1
        if (seconds.current >= 60) {
          seconds.current = 0
          addMinutes(goal, 1)
        }
      }
    }, 1000)
    return () => window.clearInterval(id)
  }, [goal, addMinutes])

  return useCallback(() => {
    lastPulse.current = Date.now()
  }, [])
}
