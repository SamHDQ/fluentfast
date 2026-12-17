import { BookMarked, Ear, Flame, Home, Import, MessageSquareQuote, Mic, type LucideIcon } from 'lucide-react'
import { selectVisibleStreak, useAppStore } from '../store/useAppStore'
import type { PageId } from '../types'

const ITEMS: { id: PageId; label: string; icon: LucideIcon }[] = [
  { id: 'today', label: 'Hoy', icon: Home },
  { id: 'ear', label: 'Oído', icon: Ear },
  { id: 'phrases', label: 'Frases', icon: MessageSquareQuote },
  { id: 'speak', label: 'Hablar', icon: Mic },
  { id: 'import', label: 'Importar', icon: Import },
  { id: 'deck', label: 'Mi mazo', icon: BookMarked }
]

export default function Sidebar() {
  const page = useAppStore((s) => s.page)
  const setPage = useAppStore((s) => s.setPage)
  const streak = useAppStore(selectVisibleStreak)

  return (
    <nav className="flex w-56 shrink-0 flex-col justify-between border-r border-surface-border bg-surface-sidebar p-3">
      <ul className="space-y-1">
        {ITEMS.map(({ id, label, icon: Icon }, i) => {
          const active = page === id
          return (
            <li key={id}>
              <button
                onClick={() => setPage(id)}
                title={`Alt+${i + 1}`}
                className={`relative flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
                  active
                    ? 'bg-surface-hover text-white'
                    : 'text-neutral-400 hover:bg-surface-card hover:text-neutral-100'
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 h-4 w-1 -translate-y-1/2 rounded-full bg-accent" />
                )}
                <Icon size={18} />
                <span>{label}</span>
              </button>
            </li>
          )
        })}
      </ul>

      <div className="flex items-center gap-2 rounded-md bg-surface-card px-3 py-2.5 text-sm">
        <Flame size={18} className={streak > 0 ? 'text-orange-400' : 'text-neutral-500'} />
        <span className="font-medium">{streak}</span>
        <span className="text-neutral-400">{streak === 1 ? 'día de racha' : 'días de racha'}</span>
      </div>
    </nav>
  )
}
