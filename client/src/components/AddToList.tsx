import { useEffect, useState } from 'react'
import type { SyntheticEvent } from 'react'
import { api } from '../api'
import type { Word, WordList, WordListCategory } from '../types'
import Dialog from './Dialog'

interface Props {
  word: Word
  onClose: () => void
  onSaved: () => void
}

export default function AddToList({ word, onClose, onSaved }: Props) {
  const [categories, setCategories] = useState<WordListCategory[]>([])
  const [initial, setInitial] = useState<Set<number>>(new Set())
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [title, setTitle] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [categoryTitle, setCategoryTitle] = useState('')

  async function load() {
    const [cats, items] = await Promise.all([
      api<WordListCategory[]>(`/word-list-category/all?dictionary_id=${word.dictionary_id}`),
      api<{ word_list_id: number }[]>(`/word-list-item/all?word_id=${word.id}`),
    ])
    const ids = items.map((i) => i.word_list_id)
    setCategories(cats)
    setInitial(new Set(ids))
    setSelected(new Set(ids))
    setCategoryId(String(cats[0]?.id ?? ''))
    if (!cats.length) setCategoryTitle('My lists')
    if (!cats.some((c) => c.wordLists.length)) setTitle('My words')
    setReady(true)
  }

  useEffect(() => {
    load().catch((err) => setError(err.message))
  }, [word.id])

  function toggle(listId: number) {
    const next = new Set(selected)
    if (!next.delete(listId)) next.add(listId)
    setSelected(next)
  }

  async function createList() {
    let id = Number(categoryId)
    if (!id) {
      const category = await api<WordListCategory>('/word-list-category/create', {
        method: 'POST',
        body: JSON.stringify({ dictionary_id: word.dictionary_id, title: categoryTitle.trim() }),
      })
      id = category.id
      setCategories((current) => [...current, { ...category, wordLists: [] }])
      setCategoryId(String(id))
    }
    const list = await api<WordList>('/word-list/create', {
      method: 'POST',
      body: JSON.stringify({ category_id: id, title: title.trim() }),
    })
    setCategories((current) => current.map((c) => (c.id === id ? { ...c, wordLists: [...c.wordLists, list] } : c)))
    setSelected((current) => new Set(current).add(list.id))
    setTitle('')
    return list.id
  }

  async function save(e: SyntheticEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const done = new Set(initial)
    try {
      const wanted = new Set(selected)
      if (title.trim()) wanted.add(await createList())

      for (const id of wanted) {
        if (done.has(id)) continue
        await api('/word-list-item/create', {
          method: 'POST',
          body: JSON.stringify({ word_list_id: id, word_id: word.id }),
        })
        done.add(id)
      }
      for (const id of initial) {
        if (wanted.has(id)) continue
        await api(`/word-list-item/${id}/${word.id}`, { method: 'DELETE' })
        done.delete(id)
      }
      onSaved()
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setInitial(done)
      setBusy(false)
      onSaved()
    }
  }

  const hasLists = categories.some((c) => c.wordLists.length)
  const changed = selected.size !== initial.size || [...selected].some((id) => !initial.has(id))

  return (
    <Dialog title={`Save “${word.value}”`} onClose={onClose}>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      {!ready && !error && <p className="muted">Loading…</p>}

      <form onSubmit={save}>
        {ready && !hasLists && <p className="muted">You have no lists yet. Name your first one and press Save.</p>}

        {categories
          .filter((c) => c.wordLists.length)
          .map((c) => (
            <div key={c.id}>
              <div className="sub-label">{c.title}</div>
              {c.wordLists.map((list) => (
                <label key={list.id} className="check">
                  <input type="checkbox" checked={selected.has(list.id)} disabled={busy} onChange={() => toggle(list.id)} />
                  <span>{list.title}</span>
                  <span className="muted small">{list.word_count}</span>
                </label>
              ))}
            </div>
          ))}

        {ready && (
          <div className={hasLists ? 'form new-list' : 'form'}>
            <label>
              {hasLists ? 'Or save to a new list' : 'List name'}
              <input
                className="input"
                required={!hasLists}
                maxLength={128}
                placeholder="Type a list name"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            {title.trim() && categories.length > 0 && (
              <label>
                Category
                <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                  <option value="">New category…</option>
                </select>
              </label>
            )}
            {title.trim() && !categoryId && (
              <label>
                Category name
                <input
                  className="input"
                  required
                  maxLength={128}
                  placeholder="Type a category name"
                  value={categoryTitle}
                  onChange={(e) => setCategoryTitle(e.target.value)}
                />
              </label>
            )}
          </div>
        )}

        <div className="dialog-actions">
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn dark" disabled={!ready || busy || (!changed && !title.trim())}>
            {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
