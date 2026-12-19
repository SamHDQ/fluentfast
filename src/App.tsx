import Sidebar from './components/Sidebar'
import TodayPage from './pages/TodayPage'
import EarPage from './pages/EarPage'
import PhrasesPage from './pages/PhrasesPage'
import SpeakPage from './pages/SpeakPage'
import ImportPage from './pages/ImportPage'
import DeckPage from './pages/DeckPage'
import SettingsPage from './pages/SettingsPage'
import { useAppearance } from './lib/appearance'
import { useGlobalHotkeys } from './hooks'
import { useAppStore } from './store/useAppStore'

export default function App() {
  useGlobalHotkeys()
  useAppearance()
  const page = useAppStore((s) => s.page)
  const hydrated = useAppStore((s) => s.hydrated)

  return (
    <div className="flex h-full flex-col bg-surface text-neutral-100">
      {/* Barra de título (zona arrastrable; los botones de Windows los dibuja Electron) */}
      <div className="drag-region flex shrink-0 items-center bg-surface-sidebar px-4 text-xs text-neutral-400 [height:36px]">
        FluentFast
      </div>
      <div className="flex min-h-0 flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1 overflow-y-auto px-10 py-6">
          {!hydrated ? (
            <p className="text-neutral-400">Cargando tu progreso…</p>
          ) : page === 'today' ? (
            <TodayPage />
          ) : page === 'ear' ? (
            <EarPage />
          ) : page === 'phrases' ? (
            <PhrasesPage />
          ) : page === 'speak' ? (
            <SpeakPage />
          ) : page === 'settings' ? (
            <SettingsPage />
          ) : page === 'deck' ? (
            <DeckPage />
          ) : (
            <ImportPage />
          )}
        </main>
      </div>
    </div>
  )
}
