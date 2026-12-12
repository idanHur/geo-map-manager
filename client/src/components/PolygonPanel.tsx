interface Props {
  drawing: boolean
  hasDrafts: boolean
  selectedName: string | null
  onAdd: () => void
  onSave: () => void
  onDelete: () => void
}

/** Polygon actions: Add (draw mode), Save (POST drafts), Delete (selected, or all). */
export default function PolygonPanel({ drawing, hasDrafts, selectedName, onAdd, onSave, onDelete }: Props) {
  return (
    <section className="panel">
      <h2>Polygon</h2>
      <div className="buttons">
        <button onClick={onAdd} className={drawing ? 'active' : ''}>{drawing ? 'Cancel' : 'Add'}</button>
        <button onClick={onSave} disabled={!hasDrafts}>Save</button>
        <button onClick={onDelete}>{selectedName ? 'Delete selected' : 'Delete all'}</button>
      </div>
      {!drawing && <p className="hint">{selectedName ? `Selected: ${selectedName}` : 'Click a polygon on the map to select it, then Delete. With nothing selected, Delete removes all.'}</p>}
      {drawing && <p className="hint">Click the map to add vertices; click the first point to close.</p>}
    </section>
  )
}
