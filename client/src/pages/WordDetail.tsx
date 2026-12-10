import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import AddToList from '../components/AddToList'
import Header from '../components/Header'
import SaveIcon from '../components/SaveIcon'
import type { Word } from '../types'
import { cefrRange } from '../utils'
import { usePolling } from '../usePolling'
import { useSavedWords } from '../useSavedWords'

function highlight(text: string, word: string) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const parts = text.split(new RegExp(`(${escaped}\\w*)`, 'gi'))
  return parts.map((part, i) => (i % 2 === 1 ? <b key={i}>{part}</b> : part))
}

export default function WordDetail() {
  const { id } = useParams()
  const [word, setWord] = useState<Word | null>(null)
  const [error, setError] = useState('')
  const { saved, refresh } = useSavedWords()
  const [adding, setAdding] = useState(false)

  function load(silent: boolean) {
    api<Word>(`/word/${id}/details`)
      .then((data) => {
        setWord(data)
        setError('')
      })
      .catch((err) => {
        if (!silent || err.status === 404) setError(err.message)
      })
  }

  useEffect(() => {
    setWord(null)
    setError('')
    load(false)
  }, [id])

  usePolling(() => load(true), 3000)


  if (error) {
    return (
      <>
        <Header />
        <main className="container">
          <BackLink />
          <div className="error">{error}</div>
        </main>
      </>
    )
  }

  if (!word) {
    return (
      <>
        <Header />
        <main className="container">
          <BackLink />
          <div className="empty">Loading…</div>
        </main>
      </>
    )
  }

  const level = cefrRange(word.meanings)
  const exampleCount = word.meanings.reduce((sum, m) => sum + (m.examples?.length ?? 0), 0)
  const target = word.dictionary?.targetLanguage
  const source = word.dictionary?.sourceLanguage

  return (
    <>
      <Header />
      <main className="container">
        <BackLink />

        <div className="tags">
          <span className="tag italic">{word.partOfSpeech.title}</span>
          {level && <span className="badge">{level}</span>}
          {source && <span className="tag soft">{source.title}</span>}
        </div>

        <h1 className="headword">{word.value}</h1>

        <button className={saved.has(word.id) ? 'btn add-btn saved' : 'btn dark add-btn'} onClick={() => setAdding(true)}>
          <SaveIcon saved={saved.has(word.id)} />
          {saved.has(word.id) ? 'Saved' : 'Save to list'}
        </button>

        {word.pronunciations.length > 0 && (
          <div className="pron-list">
            {word.pronunciations.map((p) => (
              <div key={p.id} className="pron" title={p.category?.description}>
                <span className="pron-cat">{p.category?.title}</span>
                <span className="pron-value">{p.value}</span>
              </div>
            ))}
          </div>
        )}

        <div className="detail-grid">
          <div className="stack">
            {word.meanings.length === 0 && <div className="card pad empty">This word has no meanings yet</div>}

            {word.meanings.map((m, index) => (
              <section key={m.id} className="card pad meaning">
                <div className="meaning-head">
                  <span className="num">{index + 1}</span>
                  <h3>{m.short_value || m.value}</h3>
                  {m.cefr_level && <span className="badge">{m.cefr_level}</span>}
                </div>

                {!!m.meaningProperties?.length && (
                  <div className="tags">
                    {m.meaningProperties.map(({ property }) => (
                      <span
                        key={property.id}
                        className="tag outline"
                        title={`${property.category.title}${property.description ? ': ' + property.description : ''}`}
                      >
                        {property.value}
                      </span>
                    ))}
                  </div>
                )}

                <p className="definition">{m.value}</p>

                {m.short_value && (
                  <div className="translation">
                    <div className="translation-label">{target ? `${target.title} translation` : 'Translation'}</div>
                    <div>
                      <span className="translation-main">{m.short_value}</span>
                    </div>
                  </div>
                )}

                {m.notes && (
                  <div className="notes">
                    <div className="sub-label">Notes</div>
                    <p>{m.notes}</p>
                  </div>
                )}

                {!!m.examples?.length && (
                  <div>
                    <div className="sub-label">Examples</div>
                    {m.examples.map((ex) => (
                      <div key={ex.id} className="example">
                        <div className="usage">{ex.usage}</div>
                        <p>{highlight(ex.value, word.value)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>

          <aside className="stack">
            <section className="card pad">
              <h3>About this entry</h3>
              <dl className="facts">
                <dt>Dictionary</dt>
                <dd>{word.dictionary?.title}</dd>
                {source && target && (
                  <>
                    <dt>Languages</dt>
                    <dd>
                      {source.title} → {target.title}
                    </dd>
                  </>
                )}
                <dt>Part of speech</dt>
                <dd>{word.partOfSpeech.title}</dd>
                <dt>Meanings · examples</dt>
                <dd>
                  {word.meanings.length} · {exampleCount}
                </dd>
                <dt>Pronunciations</dt>
                <dd>{word.pronunciations.length}</dd>
                {level && (
                  <>
                    <dt>Level</dt>
                    <dd>{level}</dd>
                  </>
                )}
              </dl>
              {word.partOfSpeech.description && <p className="muted small">{word.partOfSpeech.description}</p>}
            </section>

            {word.dictionary?.description && (
              <section className="card pad">
                <h3>{word.dictionary.title}</h3>
                <p className="muted small">{word.dictionary.description}</p>
              </section>
            )}
          </aside>
        </div>
      </main>
      {adding && <AddToList word={word} onClose={() => setAdding(false)} onSaved={refresh} />}
    </>
  )
}

function BackLink() {
  return (
    <Link to="/words" className="back">
      <span className="back-circle">‹</span>
      Dictionary
    </Link>
  )
}
