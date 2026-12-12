import { SYMBOLS } from '../symbols/symbols'
import SymbolIcon from './SymbolIcon'

interface Props {
  placing: boolean
  draftCount: number
  symbol: string
  selectedName: string | null
  onSymbolChange: (s: string) => void
  onAdd: () => void
  onSave: () => void
  onDelete: () => void
}

/** Object actions: pick a symbol, Add (click map to place), Save (POST drafts), Delete. */
export default function ObjectsPanel({ placing, draftCount, symbol, selectedName, onSymbolChange, onAdd, onSave, onDelete }: Props) {
  return (
    <section className="panel">
      <h2>Objects</h2>
      <div className="symbols" role="radiogroup" aria-label="Symbol">
        {Object.entries(SYMBOLS).map(([key, sym]) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={key === symbol}
            className={`symbol-option${key === symbol ? ' chosen' : ''}`}
            onClick={() => onSymbolChange(key)}
          >
            <SymbolIcon symbol={key} size={24} />
            <span>{sym.label}</span>
          </button>
        ))}
      </div>
      <div className="buttons">
        <button onClick={onAdd} className={placing ? 'active' : ''}>{placing ? 'Cancel' : 'Add'}</button>
        <button onClick={onSave} disabled={draftCount === 0} className="primary">
          Save{draftCount > 0 && <span className="badge">{draftCount}</span>}
        </button>
        <button onClick={onDelete} className="danger">{selectedName ? 'Delete selected' : 'Delete all'}</button>
      </div>
      {!placing && <p className="hint">{selectedName ? `Selected: ${selectedName}` : 'Click an object on the map to select it, then Delete. With nothing selected, Delete removes all.'}</p>}
      {placing && <p className="hint">Click the map to place the object.</p>}
    </section>
  )
}
