import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import Header from '../components/Header'
import { DeleteDialog, TitleDialog } from '../components/ListDialogs'
import type { Dictionary, WordListCategory } from '../types'
import { usePolling } from '../usePolling'

type Modal =
  | { kind: 'new-category'; parent?: WordListCategory }
  | { kind: 'edit-category'; category: WordListCategory }
  | { kind: 'delete-category'; category: WordListCategory }
  | { kind: 'new-list'; category: WordListCategory }

export default function Lists() {
  const [categories, setCategories] = useState<WordListCategory[]>([])
  const [dictionaries, setDictionaries] = useState<Dictionary[]>([])
  const [dictionaryId, setDictionaryId] = useState('')
  const [modal, setModal] = useState<Modal | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  function load(silent: boolean) {
    return api<WordListCategory[]>('/word-list-category/all')
      .then((data) => {
        setCategories(data)
        setError('')
      })
      .catch((err) => {
        if (!silent) setError(err.message)
      })
  }

  useEffect(() => {
    load(false).finally(() => setLoading(false))
    api<Dictionary[]>('/dictionary/all')
      .then((data) => {
        setDictionaries(data)
        setDictionaryId(String(data[0]?.id ?? ''))
      })
      .catch(() => {})
  }, [])

  usePolling(() => load(true), 3000)

  async function send(path: string, method: string, body?: object) {
    await api(path, { method, body: body && JSON.stringify(body) })
    await load(true)
  }

  function renderCategory(category: WordListCategory) {
    const dictionary = dictionaries.find((d) => d.id === category.dictionary_id)
    const children = categories.filter((c) => c.parent_id === category.id)
    return (
      <section key={category.id} className="category">
        <div className="category-head">
          <div>
            <h3>{category.title}</h3>
            <span className="muted small">
              {!category.parent_id && dictionary && `${dictionary.title} · `}
              {category.list_count} lists · {category.word_count} words
            </span>
            {category.description && <div className="muted small">{category.description}</div>}
          </div>
          <div className="actions">
            <button className="btn ghost mini" onClick={() => setModal({ kind: 'new-list', category })}>
              + List
            </button>
            <button className="btn ghost mini" onClick={() => setModal({ kind: 'new-category', parent: category })}>
              + Subcategory
            </button>
            <button className="btn ghost mini" onClick={() => setModal({ kind: 'edit-category', category })}>
              Edit
            </button>
            <button className="btn ghost mini" onClick={() => setModal({ kind: 'delete-category', category })}>
              Delete
            </button>
          </div>
        </div>
        <div className="card list">
          {!category.wordLists.length && <div className="empty">No lists here yet</div>}
          {category.wordLists.map((list) => (
            <Link key={list.id} to={`/lists/${list.id}`} className="row">
              <div className="row-main">
                <span className="word">{list.title}</span>
                {list.description && <div className="row-meaning">{list.description}</div>}
              </div>
              <span className="muted small">{list.word_count} words</span>
            </Link>
          ))}
        </div>
        {children.map(renderCategory)}
      </section>
    )
  }

  const close = () => setModal(null)

  return (
    <>
      <Header />
      <main className="container">
        <div className="page-head">
          <div>
            <h1 className="title">My lists</h1>
            <p className="muted">Collect words into your own lists</p>
          </div>
          <button className="btn dark" disabled={!dictionaries.length} onClick={() => setModal({ kind: 'new-category' })}>
            + New category
          </button>
        </div>

        <div className="list-search">
          {error && <div className="error">{error}</div>}
          {loading && <div className="empty">Loading…</div>}
          {!loading && !error && !categories.length && (
            <div className="card empty">No categories yet. Create one, then add lists to it.</div>
          )}
          {categories.filter((c) => !c.parent_id).map(renderCategory)}
        </div>
      </main>

      {modal?.kind === 'new-category' && (
        <TitleDialog
          heading={modal.parent ? `New category in “${modal.parent.title}”` : 'New category'}
          onClose={close}
          onSave={(values) =>
            send('/word-list-category/create', 'POST', {
              ...values,
              dictionary_id: modal.parent?.dictionary_id ?? Number(dictionaryId),
              ...(modal.parent ? { parent_id: modal.parent.id } : {}),
            })
          }
        >
          {!modal.parent && (
            <label>
              Dictionary
              <select className="input" value={dictionaryId} onChange={(e) => setDictionaryId(e.target.value)}>
                {dictionaries.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.title}
                  </option>
                ))}
              </select>
            </label>
          )}
        </TitleDialog>
      )}

      {modal?.kind === 'edit-category' && (
        <TitleDialog
          heading="Edit category"
          title={modal.category.title}
          description={modal.category.description}
          onClose={close}
          onSave={(values) => send(`/word-list-category/${modal.category.id}`, 'PATCH', values)}
        />
      )}

      {modal?.kind === 'new-list' && (
        <TitleDialog
          heading={`New list in “${modal.category.title}”`}
          onClose={close}
          onSave={(values) => send('/word-list/create', 'POST', { ...values, category_id: modal.category.id })}
        />
      )}

      {modal?.kind === 'delete-category' && (
        <DeleteDialog
          title={modal.category.title}
          text="All its subcategories and lists will be deleted too. The words stay in the dictionary."
          onClose={close}
          onDelete={() => send(`/word-list-category/${modal.category.id}`, 'DELETE')}
        />
      )}
    </>
  )
}
