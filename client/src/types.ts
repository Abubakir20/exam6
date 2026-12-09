export type Cefr = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'

export interface Language {
  id: number
  title: string
  native_title: string
  short_code: string
}

export interface PartOfSpeech {
  id: number
  title: string
  short_title: string
  description: string
}

export interface Dictionary {
  id: number
  title: string
  description: string | null
  word_count: number
  sourceLanguage?: Language
  targetLanguage?: Language
}

export interface Pronunciation {
  id: number
  value: string
  audio: string | null
  category?: { id: number; title: string; description: string }
}

export interface Example {
  id: number
  value: string
  usage: string
}

export interface Property {
  id: number
  value: string
  description: string | null
  category: { id: number; title: string }
}

export interface Meaning {
  id: number
  short_value: string | null
  value: string
  notes: string | null
  cefr_level: Cefr | null
  position: number
  examples?: Example[]
  meaningProperties?: { property: Property }[]
}

export interface Word {
  id: number
  value: string
  dictionary_id: number
  part_of_speech_id: number
  partOfSpeech: PartOfSpeech
  dictionary?: Dictionary
  meanings: Meaning[]
  pronunciations: Pronunciation[]
}

export interface Me {
  id: number
  username: string
  first_name: string
  last_name: string
}
