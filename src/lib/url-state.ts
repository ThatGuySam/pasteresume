// The address bar holds what you are looking at, so Back and Forward work.
// Resume text and answers are personal and never go in the address.

export type Patch = Record<string, string | undefined>

export function withPatch(href: string, patch: Patch): string {
  const url = new URL(href)
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined || value === '') url.searchParams.delete(key)
    else url.searchParams.set(key, value)
  }
  return url.pathname + url.search + url.hash
}

const current = () => location.pathname + location.search + location.hash

/** A step the Back button should return from. */
export function pushState(patch: Patch) {
  const next = withPatch(location.href, patch)
  if (next !== current()) history.pushState(null, '', next)
}

/** A small change, such as typing, that should not add a Back step. */
export function replaceState(patch: Patch) {
  const next = withPatch(location.href, patch)
  if (next !== current()) history.replaceState(null, '', next)
}

export function onBackOrForward(callback: (params: URLSearchParams) => void) {
  const listener = () => callback(new URLSearchParams(location.search))
  addEventListener('popstate', listener)
  return () => removeEventListener('popstate', listener)
}
