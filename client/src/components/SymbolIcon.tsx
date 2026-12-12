import { SYMBOLS } from '../symbols/symbols'

/** Inline SVG of a symbol, for use in the panels (same artwork as the map icon). */
export default function SymbolIcon({ symbol, size = 20 }: { symbol: string; size?: number }) {
  const svg = (SYMBOLS[symbol] ?? SYMBOLS.marker).svg // static, trusted markup
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}
