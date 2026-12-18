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

/**
 * Busca versiones nuevas en GitHub Releases. Si hay una, se descarga en segundo
 * plano, se avisa con una notificación de Windows y se instala al cerrar la app.
 * Solo actúa en la app empaquetada; --no-updates lo desactiva (pruebas).
 */
export function startAutoUpdates(): void {
  if (!app.isPackaged || app.commandLine.hasSwitch('no-updates')) return

  autoUpdater.on('checking-for-update', () => log('buscando actualizaciones'))
  autoUpdater.on('update-available', (i) => log(`disponible ${i.version}`))
  autoUpdater.on('update-not-available', (i) => log(`sin novedades (última: ${i.version})`))
  autoUpdater.on('update-downloaded', (i) => log(`descargada ${i.version}; se instalará al cerrar`))
  autoUpdater.on('error', (e) => log(`error: ${e.message}`))

  // Sin conexión o sin release: se registra y la app sigue igual.
  autoUpdater.checkForUpdatesAndNotify().catch((e: Error) => log(`error: ${e.message}`))
}
