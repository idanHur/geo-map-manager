import { useCallback, useState } from 'react'
import MapPanel from './components/MapPanel'
import PolygonPanel from './components/PolygonPanel'
import ObjectsPanel from './components/ObjectsPanel'
import MapDataTable from './components/MapDataTable'
import Toasts from './components/Toasts'
import { useFeatures } from './hooks/useFeatures'
import { useToasts } from './hooks/useToasts'
import { symbolLabel } from './symbols/symbols'
import { nextName } from './utils/names'
import type { Mode, ObjectDto, PolygonDto, Selection } from './types/geo'

export default function App() {
  const { toasts, notify } = useToasts()
  const polygons = useFeatures<PolygonDto>('polygons', notify)
  const objects = useFeatures<ObjectDto>('objects', notify)
  const [mode, setMode] = useState<Mode>('idle')
  const [selection, setSelection] = useState<Selection>(null)
  const [symbol, setSymbol] = useState('marker')

  const toggleMode = (m: Mode) => {
    setSelection(null)
    setMode((cur) => (cur === m ? 'idle' : m))
  }

  const onPolygonDrawn = useCallback((ring: number[][][]) => {
    polygons.addDraft({
      type: 'Feature',
      geometry: { type: 'Polygon', coordinates: ring },
      properties: { name: nextName('Polygon', polygons.items.map((i) => i.dto.properties.name)) },
    })
    setMode('idle')
  }, [polygons])

  const onMapClick = (lat: number, lon: number) => {
    const name = nextName(symbolLabel(symbol), objects.items.map((i) => i.dto.properties.name))
    objects.addDraft({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [lon, lat] },
      properties: { name, symbol },
    })
    setMode('idle')
  }

  /** Deletes the selected item of this kind, or (after confirm) everything of that kind. */
  const del = (kind: 'polygon' | 'object') => {
    const feats = kind === 'polygon' ? polygons : objects
    if (selection?.kind === kind) {
      void feats.remove(selection.key)
      setSelection(null)
    } else if (window.confirm(`Delete ALL ${kind}s? This also removes them from the database.`)) {
      void feats.removeAll()
    }
  }
  /** Name of the selected item of this kind, or null. */
  const selectedName = (kind: 'polygon' | 'object') => {
    if (selection?.kind !== kind) return null
    const list = kind === 'polygon' ? polygons.items : objects.items
    return list.find((i) => i.key === selection.key)?.dto.properties.name ?? null
  }

  return (
    <div className="layout">
      <div className="map-wrap">
        <MapPanel
          polygons={polygons.items}
          objects={objects.items}
          mode={mode}
          selection={selection}
          onSelect={setSelection}
          onPolygonDrawn={onPolygonDrawn}
          onMapClick={onMapClick}
        />
      </div>
      <aside className="side">
        <PolygonPanel
          drawing={mode === 'drawPolygon'}
          draftCount={polygons.items.filter((i) => !i.saved).length}
          selectedName={selectedName('polygon')}
          onAdd={() => toggleMode('drawPolygon')}
          onSave={() => void polygons.save()}
          onDelete={() => del('polygon')}
        />
        <ObjectsPanel
          placing={mode === 'placeObject'}
          draftCount={objects.items.filter((i) => !i.saved).length}
          symbol={symbol}
          selectedName={selectedName('object')}
          onSymbolChange={setSymbol}
          onAdd={() => toggleMode('placeObject')}
          onSave={() => void objects.save()}
          onDelete={() => del('object')}
        />
        <MapDataTable objects={objects.items} selection={selection} onSelect={setSelection} />
      </aside>
      <Toasts toasts={toasts} />
    </div>
  )
}
