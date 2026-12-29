import { type JobSearch, searchFromV1Query } from './jobs'

export interface SavedAnswer {
  id: string
  label: string
  value: string
}

export interface AnswerData {
  resumeText: string
  /** Changes the person made to parsed answers, by answer id. */
  edits: Record<string, string>
  saved: SavedAnswer[]
}

export const emptyAnswers = (): AnswerData => ({ resumeText: '', edits: {}, saved: [] })

const ANSWERS_KEY = 'pasteresume:answers'
const SEARCH_KEY = 'pasteresume:search'

/** Accept only the shape we expect, so a bad backup file cannot break the page. */
export function cleanAnswers(input: unknown): AnswerData | undefined {
  if (!input || typeof input !== 'object') return undefined
  const data = input as Record<string, unknown>
  if (typeof data.resumeText !== 'string' && !Array.isArray(data.saved)) return undefined
  const edits = data.edits && typeof data.edits === 'object' ? Object.entries(data.edits) : []
  const saved = Array.isArray(data.saved) ? data.saved : []
  return {
    resumeText: typeof data.resumeText === 'string' ? data.resumeText : '',
    edits: Object.fromEntries(edits.filter(([, value]) => typeof value === 'string')),
    saved: saved
      .filter((a) => a && typeof a.label === 'string' && typeof a.value === 'string')
      .map((a) => ({ id: typeof a.id === 'string' ? a.id : newId(), label: a.label, value: a.value })),
  }
}

export const newId = () => `s${Math.random().toString(36).slice(2, 9)}`

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false // Private mode or storage full. The caller tells the person.
  }
}

export const loadAnswers = () => cleanAnswers(read(ANSWERS_KEY)) ?? emptyAnswers()
export const saveAnswers = (data: AnswerData) => write(ANSWERS_KEY, data)
export const saveSearch = (search: JobSearch) => write(SEARCH_KEY, search)

export function loadSearch(): JobSearch | undefined {
  const stored = read(SEARCH_KEY) as JobSearch | null
  if (stored && typeof stored.terms === 'string') return stored

  // Version 1 kept one entry per search under "queries:<uuid>".
  let newest: { text: string; date: number } | undefined
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key?.startsWith('queries:')) continue
      const entry = read(key) as { text?: string; date?: number } | null
      if (entry?.text && (entry.date ?? 0) >= (newest?.date ?? 0)) newest = { text: entry.text, date: entry.date ?? 0 }
    }
  } catch {
    return undefined
  }
  return newest && searchFromV1Query(newest.text)
}
