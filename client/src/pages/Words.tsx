import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../api'
import AddToList from '../components/AddToList'
import Header from '../components/Header'
import SaveIcon from '../components/SaveIcon'
import type { Dictionary, PartOfSpeech, Word } from '../types'
import { cefrRange } from '../utils'
import { usePolling } from '../usePolling'
import { useSavedWords } from '../useSavedWords'

export default function Words() {
  const navigate = useNavigate()
  const [words, setWords] = useState<Word[]>([])
  const [dictionaries, setDictionaries] = useState<Dictionary[]>([])
  const [parts, setParts] = useState<PartOfSpeech[]>([])
  const [search, setSearch] = useState('')
  const [dictionaryId, setDictionaryId] = useState('')
  const [partId, setPartId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const { saved, refresh } = useSavedWords()
  const [adding, setAdding] = useState<Word | null>(null)

  const knownIds = useRef<Set<number> | null>(null)
  const [fresh, setFresh] = useState<Set<number>>(new Set())

  function loadFilters() {
    api<Dictionary[]>('/dictionary/all').then(setDictionaries).catch(() => {})
    api<PartOfSpeech[]>('/part-of-speech/all').then(setParts).catch(() => {})
  }

  function load(silent: boolean) {
    const params = new URLSearchParams()
    if (search.trim()) params.set('search', search.trim())
    if (dictionaryId) params.set('dictionary_id', dictionaryId)
    if (partId) params.set('part_of_speech_id', partId)

    if (!silent) setLoading(true)
    return api<Word[]>(`/word/all?${params}`)
      .then((data) => {
        const known = knownIds.current
        if (known && silent) {
          const added = data.filter((w) => !known.has(w.id)).map((w) => w.id)
          if (added.length) {
            setFresh(new Set(added))
            setTimeout(() => setFresh(new Set()), 2500)
          }
        }
        knownIds.current = new Set(data.map((w) => w.id))
        setWords(data)
        setError('')
      })
      .catch((err) => {
        if (!silent) setError(err.message)
      })
      .finally(() => {
        if (!silent) setLoading(false)
      })
  }

  useEffect(() => {
    loadFilters()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => load(false), 300)
    return () => clearTimeout(timer)
  }, [search, dictionaryId, partId])

  usePolling(() => {
    load(true)
    loadFilters()
  }, 3000)

  return (
    <>
      <Header />
      <main className="container">
        <div className="page-head">
          <div>
            <h1 className="title">Dictionary</h1>
            <p className="muted">{words.length} words</p>
          </div>
        </div>

        <div className="filters">
          <input
            className="input search"
            placeholder="Search a word…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select className="input" value={dictionaryId} onChange={(e) => setDictionaryId(e.target.value)}>
            <option value="">All dictionaries</option>
            {dictionaries.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>
          <select className="input" value={partId} onChange={(e) => setPartId(e.target.value)}>
            <option value="">All parts of speech</option>
            {parts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>

        <div className="section-label">All words · A–Z</div>

        {error && <div className="error">{error}</div>}

        <div className="card list">
          {loading && !words.length && <div className="empty">Loading…</div>}
          {!loading && !words.length && <div className="empty">No words found</div>}

          {words.map((word) => {
            const first = word.meanings[0]
            const level = cefrRange(word.meanings)
            return (
              <div key={word.id} className={fresh.has(word.id) ? 'row fresh' : 'row'}>
                <button className="row-open" onClick={() => navigate(`/words/${word.id}`)}>
                  <div className="row-main">
                    <div className="row-top">
                      <span className="word">{word.value}</span>
                      <span className="pos">{word.partOfSpeech?.short_title}</span>
                      {word.pronunciations[0] && <span className="ipa">{word.pronunciations[0].value}</span>}
                      {first?.short_value && <span className="short">{first.short_value}</span>}
                    </div>
                    {first && <div className="row-meaning">{first.value}</div>}
                  </div>
                  <div className="row-side">
                    {word.meanings.length > 1 && <span className="muted small">{word.meanings.length} meanings</span>}
                    {level && <span className="badge">{level}</span>}
                  </div>
                </button>
                <button
                  className={saved.has(word.id) ? 'icon-btn saved' : 'icon-btn'}
                  aria-label={saved.has(word.id) ? `${word.value} is saved, change lists` : `Save ${word.value} to a list`}
                  title={saved.has(word.id) ? 'Saved' : 'Save to a list'}
                  onClick={() => setAdding(word)}
                >
                  <SaveIcon saved={saved.has(word.id)} />
                </button>
              </div>
            )
          })}
        </div>
      </main>
      {adding && <AddToList word={adding} onClose={() => setAdding(null)} onSaved={refresh} />}
    </>
  )
}
