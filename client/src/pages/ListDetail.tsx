import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import Header from '../components/Header'
import { DeleteDialog, TitleDialog } from '../components/ListDialogs'
import type { Word, WordListDetail } from '../types'
import { usePolling } from '../usePolling'

export default function ListDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [list, setList] = useState<WordListDetail | null>(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [found, setFound] = useState<Word[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [modal, setModal] = useState<'edit' | 'delete' | null>(null)

  const dictionaryId = list?.category.dictionary_id

  function load(silent: boolean) {
    return api<WordListDetail>(`/word-list/${id}`)
      .then(setList)
      .catch((err) => {
        if (!silent) setError(err.message)
      })
  }

  useEffect(() => {
    setList(null)
    setError('')
    load(false)
  }, [id])

  usePolling(() => load(true), 3000)

  useEffect(() => {
    const value = search.trim()
    setFound(null)
    if (!value || !dictionaryId) return
    let active = true
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ search: value, dictionary_id: String(dictionaryId) })
      api<Word[]>(`/word/all?${params}`)
        .then((data) => active && setFound(data.slice(0, 8)))
        .catch((err) => active && setError(err.message))
    }, 300)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [search, dictionaryId])

  async function change(action: () => Promise<unknown>) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (err) {
      setError((err as Error).message)
    }
    await load(true)
    setBusy(false)
  }

  function add(wordId: number) {
    change(() =>
      api('/word-list-item/create', { method: 'POST', body: JSON.stringify({ word_list_id: Number(id), word_id: wordId }) }),
    )
  }

  function remove(wordId: number) {
    change(() => api(`/word-list-item/${id}/${wordId}`, { method: 'DELETE' }))
  }

  const inList = new Set(list?.items.map((i) => i.word_id))

  return (
    <>
      <Header />
      <main className="container">
        <Link to="/lists" className="back">
          <span className="back-circle">‹</span>
          My lists
        </Link>

        {error && <div className="error">{error}</div>}
        {!list && !error && <div className="empty">Loading…</div>}

        {list && (
          <>
            <div className="page-head">
              <div>
                <h1 className="title">{list.title}</h1>
                <p className="muted">
                  {list.category.title} · {list.items.length} words
                </p>
                {list.description && <p>{list.description}</p>}
              </div>
              <div className="actions">
                <button className="btn ghost" onClick={() => setModal('edit')}>
                  Edit
                </button>
                <button className="btn ghost" onClick={() => setModal('delete')}>
                  Delete
                </button>
              </div>
            </div>

            <div className="list-search">
              <input
                className="input"
                aria-label="Find a word to add"
                placeholder="Find a word to add…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {found && (
                <div className="card list">
                  {!found.length && <div className="empty">No words found</div>}
                  {found.map((word) => (
                    <div key={word.id} className="row">
                      <div className="row-top">
                        <span className="word">{word.value}</span>
                        <span className="pos">{word.partOfSpeech.short_title}</span>
                      </div>
                      <button className="btn ghost mini" disabled={busy || inList.has(word.id)} onClick={() => add(word.id)}>
                        {inList.has(word.id) ? 'Added' : 'Add'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="section-label">Words in this list</div>
            <div className="card list">
              {!list.items.length && <div className="empty">This list is empty</div>}
              {list.items.map(({ word }) => (
                <div key={word.id} className="row">
                  <button className="row-open" onClick={() => navigate(`/words/${word.id}`)}>
                    <div className="row-main">
                      <div className="row-top">
                        <span className="word">{word.value}</span>
                        <span className="pos">{word.partOfSpeech.short_title}</span>
                        {word.meanings[0]?.short_value && <span className="short">{word.meanings[0].short_value}</span>}
                      </div>
                      {word.meanings[0] && <div className="row-meaning">{word.meanings[0].value}</div>}
                    </div>
                  </button>
                  <button
                    className="icon-btn"
                    aria-label={`Remove ${word.value} from the list`}
                    title="Remove from the list"
                    disabled={busy}
                    onClick={() => remove(word.id)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      {list && modal === 'edit' && (
        <TitleDialog
          heading="Edit list"
          title={list.title}
          description={list.description}
          onClose={() => setModal(null)}
          onSave={async (values) => {
            await api(`/word-list/${id}`, { method: 'PATCH', body: JSON.stringify(values) })
            await load(true)
          }}
        />
      )}
      {list && modal === 'delete' && (
        <DeleteDialog
          title={list.title}
          text="The words stay in the dictionary."
          onClose={() => setModal(null)}
          onDelete={async () => {
            await api(`/word-list/${id}`, { method: 'DELETE' })
            navigate('/lists')
          }}
        />
      )}
    </>
  )
}
