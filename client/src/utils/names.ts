/**
 * Next free default name, e.g. "Jeep 3". Uses the highest existing number,
 * so deleting an item never leads to two items with the same name.
 */
export function nextName(prefix: string, names: string[]): string {
  const numbers = names
    .filter((n) => n.startsWith(`${prefix} `))
    .map((n) => Number(n.slice(prefix.length + 1)))
    .filter(Number.isInteger)
  return `${prefix} ${Math.max(0, ...numbers) + 1}`
}
