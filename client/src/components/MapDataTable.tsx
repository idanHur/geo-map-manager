import type { Item, ObjectDto } from '../types/geo'

/** Table of saved objects: Object / Lat / Lon. */
export default function MapDataTable({ objects }: { objects: Item<ObjectDto>[] }) {
  const saved = objects.filter((o) => o.saved)
  return (
    <section className="panel data">
      <h2>Map Data</h2>
      <table>
        <thead>
          <tr><th>Object</th><th>Lat</th><th>Lon</th></tr>
        </thead>
        <tbody>
          {saved.map((o) => (
            <tr key={o.key}>
              <td>{o.dto.properties.name}</td>
              <td>{o.dto.geometry.coordinates[1].toFixed(5)}</td>
              <td>{o.dto.geometry.coordinates[0].toFixed(5)}</td>
            </tr>
          ))}
          {saved.length === 0 && <tr><td colSpan={3} className="empty">No saved objects</td></tr>}
        </tbody>
      </table>
    </section>
  )
}
