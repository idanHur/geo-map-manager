import { SYMBOLS } from '../symbols/symbols'

interface Props {
  placing: boolean
  hasDrafts: boolean
  symbol: string
  selectedName: string | null
  onSymbolChange: (s: string) => void
  onAdd: () => void
  onSave: () => void
  onDelete: () => void
}

/** Object actions: pick a symbol, Add (click map to place), Save (POST drafts), Delete. */
export default function ObjectsPanel({ placing, hasDrafts, symbol, selectedName, onSymbolChange, onAdd, onSave, onDelete }: Props) {
  return (
    <section className="panel">
      <h2>Objects</h2>
      <label className="row">
        Symbol
        <select value={symbol} onChange={(e) => onSymbolChange(e.target.value)}>
          {Object.entries(SYMBOLS).map(([key, s]) => (
            <option key={key} value={key}>{s.label}</option>
          ))}
        </select>
      </label>
      <div className="buttons">
        <button onClick={onAdd} className={placing ? 'active' : ''}>{placing ? 'Cancel' : 'Add'}</button>
        <button onClick={onSave} disabled={!hasDrafts}>Save</button>
        <button onClick={onDelete}>{selectedName ? 'Delete selected' : 'Delete all'}</button>
      </div>
      {!placing && <p className="hint">{selectedName ? `Selected: ${selectedName}` : 'Click an object on the map to select it, then Delete. With nothing selected, Delete removes all.'}</p>}
      {placing && <p className="hint">Click the map to place the object.</p>}
    </section>
  )
}
