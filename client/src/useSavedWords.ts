import { useCallback, useEffect, useState } from 'react'
import { api } from './api'
import { usePolling } from './usePolling'

export function useSavedWords() {
  const [saved, setSaved] = useState<Set<number>>(new Set())

  const refresh = useCallback(() => {
    api<{ word_id: number }[]>('/word-list-item/all')
      .then((items) => setSaved(new Set(items.map((i) => i.word_id))))
      .catch(() => {})
  }, [])

  useEffect(refresh, [refresh])
  usePolling(refresh, 3000)

  return { saved, refresh }
}
