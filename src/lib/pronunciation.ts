export interface WordResult {
  word: string
  ok: boolean
}

export interface PronunciationResult {
  words: WordResult[]
  score: number // 0-100
}

const CONTRACTIONS: Record<string, string> = {
  "i'm": 'i am',
  "it's": 'it is',
  "that's": 'that is',
  "let's": 'let us',
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "can't": 'cannot',
  "isn't": 'is not',
  "we're": 'we are',
  "you're": 'you are',
  "they're": 'they are',
  "i'll": 'i will',
  "we'll": 'we will',
  "i've": 'i have',
  "i'd": 'i would'
}

const NUMBERS: Record<string, string> = {
  '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six',
  '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten', '11': 'eleven', '12': 'twelve'
}

/** Convierte una palabra en una o varias formas comparables ("I'm" -> i, am). */
function normalize(word: string): string[] {
  const w = word.toLowerCase().replace(/’/g, "'").replace(/[^a-z0-9']/g, '')
  if (!w) return []
  const expanded = CONTRACTIONS[w] ?? NUMBERS[w] ?? w
  return expanded.split(' ').map((p) => p.replace(/'/g, ''))
}

/**
 * Compara la frase objetivo con lo que entendió el reconocedor usando la
 * subsecuencia común más larga, y marca cada palabra objetivo como entendida o no.
 */
export function comparePronunciation(target: string, heard: string): PronunciationResult {
  const display = target.split(/\s+/).filter((w) => normalize(w).length > 0)
  const expected: { token: string; index: number }[] = []
  display.forEach((w, index) => normalize(w).forEach((token) => expected.push({ token, index })))
  const got = heard.split(/\s+/).flatMap(normalize)

  const lcs = Array.from({ length: expected.length + 1 }, () => new Array<number>(got.length + 1).fill(0))
  for (let i = expected.length - 1; i >= 0; i--) {
    for (let j = got.length - 1; j >= 0; j--) {
      lcs[i][j] =
        expected[i].token === got[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])
    }
  }

  const matched = new Set<number>()
  for (let i = 0, j = 0; i < expected.length && j < got.length; ) {
    if (expected[i].token === got[j]) {
      matched.add(i)
      i++
      j++
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) i++
    else j++
  }

  const words = display.map((word, index) => ({
    word,
    ok: expected.every((e, k) => e.index !== index || matched.has(k))
  }))
  // Las palabras de más también restan.
  const total = Math.max(expected.length, got.length)
  return { words, score: total === 0 ? 0 : Math.round((matched.size / total) * 100) }
}
