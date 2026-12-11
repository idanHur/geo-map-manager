import { useCallback, useEffect, useRef, useState } from 'react'
import type { Item } from '../types/geo'
import { featuresApi } from '../api/features'

type Dto = { id?: string }

/**
 * Manages a list of features: saved ones from the server plus local drafts.
 * Drafts only reach the server (and MongoDB) when `save` is called.
 */
export function useFeatures<T extends Dto>(resource: string) {
  const api = useRef(featuresApi<T>(resource)).current
  const draftCounter = useRef(0)
  const [items, setItems] = useState<Item<T>[]>([])
  const [error, setError] = useState<string | null>(null)

  const run = useCallback(async (fn: () => Promise<void>) => {
    try {
      setError(null)
      await fn()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }, [])

  useEffect(() => {
    void run(async () => {
      const saved = await api.getAll()
      setItems(saved.map((dto) => ({ key: dto.id!, saved: true, dto })))
    })
  }, [api, run])

  const addDraft = useCallback((dto: T) => {
    const key = `draft-${++draftCounter.current}`
    setItems((prev) => [...prev, { key, saved: false, dto }])
    return key
  }, [])

  /** POSTs all drafts; the server's response (with ids) replaces them. */
  const save = useCallback(
    () =>
      run(async () => {
        const drafts = items.filter((i) => !i.saved)
        if (drafts.length === 0) return
        const created = await api.create(drafts.map((d) => d.dto))
        setItems((prev) => [
          ...prev.filter((i) => i.saved),
          ...created.map((dto) => ({ key: dto.id!, saved: true, dto })),
        ])
      }),
    [api, items, run],
  )

  /** Removes one item (server call only if it was saved). */
  const remove = useCallback(
    (key: string) =>
      run(async () => {
        const item = items.find((i) => i.key === key)
        if (item?.saved) await api.remove(key)
        setItems((prev) => prev.filter((i) => i.key !== key))
      }),
    [api, items, run],
  )

  const removeAll = useCallback(
    () =>
      run(async () => {
        await api.removeAll()
        setItems([])
      }),
    [api, run],
  )

  return { items, error, addDraft, save, remove, removeAll }
}
