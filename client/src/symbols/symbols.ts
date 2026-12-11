import L from 'leaflet'

/** Available object symbols. `svg` is the inner icon drawn inside a 32x32 viewBox. */
export const SYMBOLS: Record<string, { label: string; svg: string }> = {
  marker: {
    label: 'Marker',
    svg: '<path d="M16 2a9 9 0 0 0-9 9c0 7 9 19 9 19s9-12 9-19a9 9 0 0 0-9-9z" fill="#2a7de1" stroke="#fff" stroke-width="2"/><circle cx="16" cy="11" r="3.5" fill="#fff"/>',
  },
  jeep: {
    label: 'Jeep',
    svg: '<path d="M3 20v-6l3-1 3-5h9l3 5h5v7z" fill="#4b5d2a" stroke="#fff" stroke-width="1.5"/><rect x="10" y="9" width="6" height="4" fill="#cfe3ff"/><circle cx="9" cy="22" r="3.5" fill="#222" stroke="#fff"/><circle cx="23" cy="22" r="3.5" fill="#222" stroke="#fff"/>',
  },
  tank: {
    label: 'Tank',
    svg: '<rect x="4" y="16" width="24" height="9" rx="4" fill="#5a5a3a" stroke="#fff" stroke-width="1.5"/><rect x="9" y="10" width="13" height="6" fill="#6b6b45" stroke="#fff" stroke-width="1.5"/><rect x="21" y="12" width="9" height="2.5" fill="#444"/>',
  },
  helicopter: {
    label: 'Helicopter',
    svg: '<ellipse cx="14" cy="18" rx="9" ry="5.5" fill="#3b4a5a" stroke="#fff" stroke-width="1.5"/><rect x="21" y="16.5" width="9" height="3" fill="#3b4a5a"/><rect x="4" y="9" width="20" height="2" fill="#222"/><rect x="13" y="10" width="2" height="3" fill="#222"/>',
  },
}

export const symbolLabel = (key: string) => SYMBOLS[key]?.label ?? 'Object'

/** Builds a Leaflet icon for a symbol; selected icons get a highlight ring via CSS. */
export function symbolIcon(key: string, selected = false, draft = false): L.DivIcon {
  const svg = (SYMBOLS[key] ?? SYMBOLS.marker).svg
  return L.divIcon({
    className: `symbol-icon${selected ? ' selected' : ''}${draft ? ' draft' : ''}`,
    html: `<svg viewBox="0 0 32 32" width="32" height="32">${svg}</svg>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  })
}
