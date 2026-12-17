/** Fecha local en formato YYYY-MM-DD (no UTC, para que el día cambie a medianoche local). */
export function todayKey(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() + days)
  return todayKey(date)
}

export function daysBetween(a: string, b: string): number {
  const [ya, ma, da] = a.split('-').map(Number)
  const [yb, mb, db] = b.split('-').map(Number)
  const t1 = Date.UTC(ya, ma - 1, da)
  const t2 = Date.UTC(yb, mb - 1, db)
  return Math.round((t2 - t1) / 86_400_000)
}
