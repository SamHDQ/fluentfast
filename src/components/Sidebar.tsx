import {
  BookMarked,
  Ear,
  Flame,
  Home,
  Import,
  MessageSquareQuote,
  Mic,
  Settings,
  type LucideIcon
} from 'lucide-react'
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
  const streak = useAppStore(selectVisibleStreak)

  return (
    <nav className="flex w-60 shrink-0 flex-col gap-4 overflow-y-auto border-r border-surface-border bg-surface-sidebar p-3">
      <ul className="space-y-1">
        {ITEMS.map((item, i) => (
          <NavItem key={item.id} {...item} hint={`Alt+${i + 1}`} />
        ))}
      </ul>

      <div className="mt-auto space-y-2">
        <div className="card flex items-center gap-3 px-4 py-3 text-sm">
          <Flame size={20} className={streak > 0 ? 'text-warn' : 'text-neutral-500'} />
          <span>
            <span className="font-semibold">{streak}</span>{' '}
            <span className="text-neutral-400">{streak === 1 ? 'día de racha' : 'días de racha'}</span>
          </span>
        </div>
        <ul>
          <NavItem id="settings" label="Ajustes" icon={Settings} hint="Alt+7" />
        </ul>
      </div>
    </nav>
  )
}

function NavItem({ id, label, icon: Icon, hint }: { id: PageId; label: string; icon: LucideIcon; hint: string }) {
  const active = useAppStore((s) => s.page === id)
  const setPage = useAppStore((s) => s.setPage)
  return (
    <li>
      <button
        onClick={() => setPage(id)}
        title={hint}
        aria-current={active ? 'page' : undefined}
        className={`flex min-h-[3rem] w-full items-center gap-3 rounded-xl px-4 text-base transition-colors ${
          active
            ? 'bg-accent/15 font-semibold text-accent'
            : 'text-neutral-300 hover:bg-surface-hover hover:text-neutral-100'
        }`}
      >
        <Icon size={20} />
        <span>{label}</span>
      </button>
    </li>
  )
}
