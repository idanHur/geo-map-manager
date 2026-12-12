import { useEffect, useRef, useState } from 'react'
import { SYMBOLS } from '../symbols/symbols'
import SymbolIcon from './SymbolIcon'

interface Props {
  value: string
  onChange: (symbol: string) => void
}

/** Dropdown that shows an icon next to each symbol (a native <select> cannot render icons). */
export default function SymbolDropdown({ value, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  // Close when clicking outside or pressing Escape.
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="dropdown" ref={root}>
      <button
        type="button"
        className="dropdown-toggle"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <SymbolIcon symbol={value} size={22} />
        <span className="grow">{SYMBOLS[value]?.label}</span>
        <span aria-hidden="true">{'\u25BE'}</span>
      </button>
      {open && (
        <ul className="dropdown-list" role="listbox">
          {Object.entries(SYMBOLS).map(([key, sym]) => (
            <li
              key={key}
              role="option"
              aria-selected={key === value}
              className={key === value ? 'chosen' : ''}
              onClick={() => {
                onChange(key)
                setOpen(false)
              }}
            >
              <SymbolIcon symbol={key} size={22} />
              {sym.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
