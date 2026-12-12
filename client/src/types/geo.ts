/** GeoJSON-style DTOs matching the server API. Coordinates are [longitude, latitude]. */
export interface Geometry<C> {
  type: string
  coordinates: C
}

export interface PolygonDto {
  id?: string
  type: 'Feature'
  geometry: Geometry<number[][][]>
  properties: { name: string }
}

export interface ObjectDto {
  id?: string
  type: 'Feature'
  geometry: Geometry<number[]>
  properties: { name: string; symbol: string }
}

/** A feature on the map: saved (has a server id) or a local draft not yet saved. */
export interface Item<T> {
  key: string
  saved: boolean
  dto: T
}

export type Selection = { kind: 'polygon' | 'object'; key: string } | null
export type Mode = 'idle' | 'drawPolygon' | 'placeObject'
