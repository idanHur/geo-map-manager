import SymbolIcon from './SymbolIcon'
import type { Item, ObjectDto, Selection } from '../types/geo'

interface Props {
  objects: Item<ObjectDto>[]
  selection: Selection
  onSelect: (s: Selection) => void
}

/** Table of saved objects (Object / Lat / Lon). Clicking a row selects the object on the map. */
export default function MapDataTable({ objects, selection, onSelect }: Props) {
  const saved = objects.filter((o) => o.saved)
  return (
    <section className="panel data">
      <h2>Map Data</h2>
      <table>
        <thead>
          <tr><th>Object</th><th>Lat</th><th>Lon</th></tr>
        </thead>
        <tbody>
          {saved.map((o) => {
            const selected = selection?.kind === 'object' && selection.key === o.key
            return (
              <tr
                key={o.key}
                className={selected ? 'selected' : ''}
                onClick={() => onSelect(selected ? null : { kind: 'object', key: o.key })}
              >
                <td><span className="name"><SymbolIcon symbol={o.dto.properties.symbol} size={18} />{o.dto.properties.name}</span></td>
                <td>{o.dto.geometry.coordinates[1].toFixed(5)}</td>
                <td>{o.dto.geometry.coordinates[0].toFixed(5)}</td>
              </tr>
            )
          })}
          {saved.length === 0 && <tr><td colSpan={3} className="empty">No saved objects</td></tr>}
        </tbody>
      </table>
    </section>
  )
}
