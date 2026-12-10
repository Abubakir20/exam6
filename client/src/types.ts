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

export interface WordList {
  id: number
  category_id: number
  title: string
  description: string | null
  word_count: number
}

export interface WordListCategory {
  id: number
  dictionary_id: number
  parent_id: number | null
  title: string
  description: string | null
  list_count: number
  word_count: number
  wordLists: WordList[]
}

export interface WordListDetail extends WordList {
  category: Omit<WordListCategory, 'wordLists'>
  items: { word_id: number; position: number; word: Word }[]
}

export interface Me {
  id: number
  username: string
  first_name: string
  last_name: string
}
