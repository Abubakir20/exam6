import { useState } from 'react'
import type { ReactNode, SyntheticEvent } from 'react'
import Dialog from './Dialog'

interface TitleProps {
  heading: string
  title?: string
  description?: string | null
  children?: ReactNode
  onSave: (values: { title: string; description: string }) => Promise<void>
  onClose: () => void
}

export function TitleDialog({ heading, title = '', description, children, onSave, onClose }: TitleProps) {
  const [name, setName] = useState(title)
  const [text, setText] = useState(description ?? '')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: SyntheticEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await onSave({ title: name, description: text })
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <Dialog title={heading} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}
        <label>
          Title
          <input className="input" required maxLength={128} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Description (optional)
          <input className="input" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        {children}
        <div className="dialog-actions">
          <button type="button" className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn dark" disabled={busy}>
            Save
          </button>
        </div>
      </form>
    </Dialog>
  )
}

interface DeleteProps {
  title: string
  text: string
  onDelete: () => Promise<void>
  onClose: () => void
}

export function DeleteDialog({ title, text, onDelete, onClose }: DeleteProps) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function remove() {
    setBusy(true)
    try {
      await onDelete()
      onClose()
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <Dialog title={`Delete “${title}”?`} onClose={onClose}>
      <p className="muted">{text}</p>
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      <div className="dialog-actions">
        <button className="btn ghost" onClick={onClose}>
          Cancel
        </button>
        <button className="btn danger" disabled={busy} onClick={remove}>
          Delete
        </button>
      </div>
    </Dialog>
  )
}
