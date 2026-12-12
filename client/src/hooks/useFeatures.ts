import { useCallback, useEffect, useRef, useState } from 'react'
import type { Item } from '../types/geo'
import { featuresApi } from '../api/features'
import type { Notify } from './useToasts'

type Dto = { id?: string }

/**
 * Manages a list of features: saved ones from the server plus local drafts.
 * Drafts only reach the server (and MongoDB) when `save` is called.
 */
export function useFeatures<T extends Dto>(resource: string, notify: Notify) {
  const api = useRef(featuresApi<T>(resource)).current
  const draftCounter = useRef(0)
  const [items, setItems] = useState<Item<T>[]>([])

  const run = useCallback(async (fn: () => Promise<void>) => {
    try {
      await fn()
    } catch (e) {
      notify(e instanceof Error ? e.message : String(e), 'error')
    }
  }, [notify])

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
        const noun = created.length === 1 ? resource.replace(/s$/, '') : resource
        notify(`Saved ${created.length} ${noun}`)
      }),
    [api, items, run, notify, resource],
  )

  /** Removes one item (server call only if it was saved). */
  const remove = useCallback(
    (key: string) =>
      run(async () => {
        const item = items.find((i) => i.key === key)
        if (item?.saved) await api.remove(key)
        setItems((prev) => prev.filter((i) => i.key !== key))
        notify(`Deleted 1 ${resource.replace(/s$/, '')}`)
      }),
    [api, items, run, notify, resource],
  )

  const removeAll = useCallback(
    () =>
      run(async () => {
        await api.removeAll()
        setItems([])
        notify(`Deleted all ${resource}`)
      }),
    [api, run, notify, resource],
  )

  return { items, addDraft, save, remove, removeAll }
}
