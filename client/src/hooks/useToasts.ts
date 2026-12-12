import { useCallback, useState } from 'react'

export interface Toast {
  id: number
  kind: 'success' | 'error'
  text: string
}

export type Notify = (text: string, kind?: Toast['kind']) => void

/** Small toast queue: messages disappear on their own after a few seconds. */
export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([])

  const notify: Notify = useCallback((text, kind = 'success') => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, kind, text }])
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), kind === 'error' ? 6000 : 2500)
  }, [])

  return { toasts, notify }
}
