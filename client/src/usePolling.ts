import { useEffect, useRef } from 'react'

export function usePolling(callback: () => void, ms: number) {
  const saved = useRef(callback)

  useEffect(() => {
    saved.current = callback
  })

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === 'visible') saved.current()
    }
    const timer = setInterval(tick, ms)
    window.addEventListener('focus', tick)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', tick)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [ms])
}
