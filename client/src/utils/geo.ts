import type L from 'leaflet'

/** Leaflet [lat, lon] -> GeoJSON [lon, lat]. */
export const toPosition = (p: L.LatLng): number[] => [p.lng, p.lat]

/** Builds a closed GeoJSON polygon ring from Leaflet points. */
export function toRing(points: L.LatLng[]): number[][][] {
  const ring = points.map(toPosition)
  return [[...ring, ring[0]]]
}

/** GeoJSON ring -> Leaflet [lat, lon] positions (drops the repeated closing point). */
export const ringToLatLngs = (coords: number[][][]): [number, number][] =>
  coords[0].slice(0, -1).map(([lon, lat]) => [lat, lon])
