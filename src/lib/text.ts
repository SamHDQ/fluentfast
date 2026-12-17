/** Divide un texto en oraciones (por saltos de línea y signos de puntuación). */
export function splitSentences(text: string): string[] {
  const out: string[] = []
  for (const line of text.split(/\r?\n/)) {
    const clean = line.replace(/\s+/g, ' ').trim()
    if (!clean) continue
    for (const part of clean.split(/(?<=[.!?…])\s+/)) {
      const s = part.trim()
      if (s.length > 1) out.push(s)
    }
  }
  return out.slice(0, 300)
}
