import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet-draw'
import { MapContainer, Marker, Polygon, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import type { Item, Mode, ObjectDto, PolygonDto, Selection } from '../types/geo'
import { symbolIcon } from '../symbols/symbols'
import { ringToLatLngs, toRing } from '../utils/geo'

interface Props {
  polygons: Item<PolygonDto>[]
  objects: Item<ObjectDto>[]
  mode: Mode
  selection: Selection
  onSelect: (s: Selection) => void
  onPolygonDrawn: (ring: number[][][]) => void
  onMapClick: (lat: number, lon: number) => void
}

/** Enables leaflet-draw's polygon tool while mode === 'drawPolygon'. Clicking the first vertex closes it. */
function PolygonDrawer({ active, onDrawn }: { active: boolean; onDrawn: (ring: number[][][]) => void }) {
  const map = useMap()
  // Keep the latest callback in a ref so re-renders don't restart an in-progress drawing.
  const onDrawnRef = useRef(onDrawn)
  useEffect(() => { onDrawnRef.current = onDrawn })
  useEffect(() => {
    if (!active) return
    const drawer = new L.Draw.Polygon(map as unknown as L.DrawMap, {
      showArea: false, // avoids a known leaflet-draw bug
      allowIntersection: false, // MongoDB rejects polygons whose edges cross
      shapeOptions: { color: '#e67e22' },
    })
    const handler = (e: L.LeafletEvent) => {
      const layer = (e as L.DrawEvents.Created).layer as L.Polygon
      onDrawnRef.current(toRing(layer.getLatLngs()[0] as L.LatLng[]))
    }
    map.on(L.Draw.Event.CREATED, handler)
    drawer.enable()
    return () => {
      map.off(L.Draw.Event.CREATED, handler)
      drawer.disable()
    }
  }, [active, map])
  return null
}

/** Pans the map to the selected object if it is off-screen (e.g. selected from the table). */
function PanToSelection({ selection, objects }: { selection: Selection; objects: Item<ObjectDto>[] }) {
  const map = useMap()
  useEffect(() => {
    if (selection?.kind !== 'object') return
    const o = objects.find((i) => i.key === selection.key)
    if (!o) return
    const pos = L.latLng(o.dto.geometry.coordinates[1], o.dto.geometry.coordinates[0])
    if (!map.getBounds().contains(pos)) map.panTo(pos)
    // only when the selection changes, not on every objects update
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selection, map])
  return null
}

/** Reports map clicks (placing objects, clearing selection) while not drawing. */
function ClickHandler({ mode, onClick, onBackgroundClick }: {
  mode: Mode
  onClick: (lat: number, lon: number) => void
  onBackgroundClick: () => void
}) {
  useMapEvents({
    click(e) {
      if (mode === 'placeObject') onClick(e.latlng.lat, e.latlng.lng)
      else if (mode === 'idle') onBackgroundClick()
    },
  })
  return null
}

export default function MapPanel({ polygons, objects, mode, selection, onSelect, onPolygonDrawn, onMapClick }: Props) {
  const isSelected = (kind: 'polygon' | 'object', key: string) => selection?.kind === kind && selection.key === key

  return (
    <MapContainer center={[32.05, 34.8]} zoom={11} className="map">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <PolygonDrawer active={mode === 'drawPolygon'} onDrawn={onPolygonDrawn} />
      <PanToSelection selection={selection} objects={objects} />
      <ClickHandler mode={mode} onClick={onMapClick} onBackgroundClick={() => onSelect(null)} />

      {polygons.map((p) => (
        <Polygon
          key={p.key}
          positions={ringToLatLngs(p.dto.geometry.coordinates)}
          pathOptions={{
            color: isSelected('polygon', p.key) ? '#d62828' : p.saved ? '#2a7de1' : '#e67e22',
            dashArray: p.saved ? undefined : '6',
            weight: isSelected('polygon', p.key) ? 4 : 3,
          }}
          eventHandlers={{
            click: (e) => {
              if (mode !== 'idle') return
              L.DomEvent.stopPropagation(e)
              onSelect({ kind: 'polygon', key: p.key })
            },
          }}
        />
      ))}

      {objects.map((o) => (
        <Marker
          key={`${o.key}-${isSelected('object', o.key)}`}
          position={[o.dto.geometry.coordinates[1], o.dto.geometry.coordinates[0]]}
          icon={symbolIcon(o.dto.properties.symbol, isSelected('object', o.key), !o.saved)}
          eventHandlers={{
            click: (e) => {
              if (mode !== 'idle') return
              L.DomEvent.stopPropagation(e)
              onSelect({ kind: 'object', key: o.key })
            },
          }}
        />
      ))}
    </MapContainer>
  )
}
