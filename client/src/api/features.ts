const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:5000'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })
  if (!res.ok) {
    // The API explains rejected input as { error }.
    const body = await res.json().catch(() => null)
    throw new Error(body?.error ?? `${init?.method ?? 'GET'} ${path} failed (${res.status})`)
  }
  return res.status === 204 ? (undefined as T) : res.json()
}

/** Typed REST helpers for one resource, e.g. 'polygons' or 'objects'. */
export function featuresApi<T>(resource: string) {
  const path = `/api/${resource}`
  return {
    getAll: () => request<T[]>(path),
    create: (items: T[]) => request<T[]>(path, { method: 'POST', body: JSON.stringify(items) }),
    remove: (id: string) => request<void>(`${path}/${id}`, { method: 'DELETE' }),
    removeAll: () => request<void>(path, { method: 'DELETE' }),
  }
}
