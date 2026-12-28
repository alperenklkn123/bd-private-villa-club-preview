const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)

export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

/** Someone else saved while this was being edited: their version, with the fields changed here on top. */
export function merge<T>(base: T, mine: T, theirs: T): T {
  if (isObject(base) && isObject(mine) && isObject(theirs)) {
    return Object.fromEntries(Object.keys(theirs).map((k) => [k, merge(base[k], mine[k], theirs[k])])) as T
  }
  return same(base, mine) ? theirs : mine
}
