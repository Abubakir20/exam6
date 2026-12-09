import type { Cefr, Meaning } from './types'

const LEVELS: Cefr[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']

export function cefrRange(meanings: Meaning[]) {
  const levels = meanings
    .map((m) => m.cefr_level)
    .filter((l): l is Cefr => !!l)
    .sort((a, b) => LEVELS.indexOf(a) - LEVELS.indexOf(b))
  if (!levels.length) return null
  const first = levels[0]
  const last = levels[levels.length - 1]
  return first === last ? first : `${first}–${last}`
}
