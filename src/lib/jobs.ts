// Builds Google searches that only look at company hiring sites.

export const hrSites = [
  'greenhouse.io',
  'breezy.hr',
  'jobs.lever.co',
  'apply.workable.com',
  'bamboohr.com',
  'jobs.ashbyhq.com',
]

export const perks = [
  { id: 'remote', label: 'Remote' },
  { id: 'health', label: 'Health Insurance' },
  { id: '401k', label: '401k' },
  { id: 'pto', label: 'Paid Time Off' },
  { id: 'stock', label: 'Stock Options' },
  { id: 'flexible', label: 'Flexible Hours' },
]

/** How much time each Google search covers, and how many searches to list. */
export const periods = [
  { id: '1w', label: '1 week', weeks: 1, rows: 8 },
  { id: '1m', label: '1 month', months: 1, rows: 12 },
  { id: '2m', label: '2 months', months: 2, rows: 6 },
  { id: '3m', label: '3 months', months: 3, rows: 4 },
  { id: '6m', label: '6 months', months: 6, rows: 4 },
  { id: '12m', label: '1 year', months: 12, rows: 3 },
] as const

export type PeriodId = (typeof periods)[number]['id']

export interface JobSearch {
  terms: string
  /** Whether to put the salary range in the Google search. */
  salary: boolean
  min: number
  max: number
  perks: string[]
  period: PeriodId
}

// Above this, Google's number range starts matching things that are not salaries.
export const salaryLimit = 900_000

export const defaultSearch: JobSearch = {
  terms: '',
  salary: true,
  min: 70_000,
  max: 250_000,
  perks: [],
  period: '1m',
}

export interface SearchWindow {
  label: string
  after: string
  before?: string
}

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const month = (d: Date, style: 'long' | 'short') => d.toLocaleString('en-US', { month: style })

function monthLabel(first: Date, last: Date) {
  if (first.getTime() === last.getTime()) return `${month(first, 'long')} ${first.getFullYear()}`
  const startYear = first.getFullYear() === last.getFullYear() ? '' : ` ${first.getFullYear()}`
  return `${month(first, 'short')}${startYear} to ${month(last, 'short')} ${last.getFullYear()}`
}

/**
 * Back-to-back date windows, newest first. The newest one has no end date so
 * today's postings are included. Each window starts "after" the day before its
 * first day, so a posting on a boundary shows up twice at worst, never zero times.
 */
export function searchWindows(periodId: PeriodId, now = new Date()): SearchWindow[] {
  const period = periods.find((p) => p.id === periodId) ?? periods[1]
  const windows: SearchWindow[] = []

  for (let row = 0; row < period.rows; row++) {
    if ('weeks' in period) {
      const last = new Date(now.getFullYear(), now.getMonth(), now.getDate() - row * 7)
      const first = new Date(last.getFullYear(), last.getMonth(), last.getDate() - 6)
      const next = new Date(last.getFullYear(), last.getMonth(), last.getDate() + 1)
      const beforeFirst = new Date(first.getFullYear(), first.getMonth(), first.getDate() - 1)
      windows.push({
        label: row === 0 ? 'Past 7 days' : `${month(first, 'short')} ${first.getDate()} to ${month(last, 'short')} ${last.getDate()}, ${last.getFullYear()}`,
        after: iso(beforeFirst),
        before: row === 0 ? undefined : iso(next),
      })
      continue
    }
    const last = new Date(now.getFullYear(), now.getMonth() - row * period.months, 1)
    const first = new Date(last.getFullYear(), last.getMonth() - (period.months - 1), 1)
    const next = new Date(last.getFullYear(), last.getMonth() + 1, 1)
    const label = monthLabel(first, last)
    windows.push({
      label: row === 0 ? `${label}, so far` : label,
      after: iso(new Date(first.getFullYear(), first.getMonth(), 0)),
      before: row === 0 ? undefined : iso(next),
    })
  }
  return windows
}

export function buildQuery(search: JobSearch, window?: SearchWindow): string {
  const max = Math.min(search.max || salaryLimit, salaryLimit)
  const min = Math.min(search.min || 0, max)
  const parts = [
    search.terms.trim().replace(/\s+/g, ' '),
    ...perks.filter((p) => search.perks.includes(p.id)).map((p) => p.label),
    search.salary ? `$${min}..$${max}` : '',
    `( ${hrSites.map((site) => `site:${site}`).join(' OR ')} )`,
  ]
  if (window?.before) parts.push(`before:${window.before}`)
  if (window) parts.push(`after:${window.after}`)
  return parts.filter(Boolean).join(' ')
}

export const googleUrl = (query: string) =>
  `https://www.google.com/search?q=${encodeURIComponent(query).replace(/%20/g, '+')}`

export function searchFromParams(params: URLSearchParams): JobSearch {
  const number = (key: string, fallback: number) => {
    const value = Number(params.get(key))
    return params.get(key) && Number.isFinite(value) && value >= 0 ? value : fallback
  }
  const period = params.get('period')
  return {
    terms: params.get('terms') ?? '',
    salary: params.get('salary') !== 'off',
    min: number('min', defaultSearch.min),
    max: number('max', defaultSearch.max),
    perks: (params.get('perks') ?? '').split(',').filter((id) => perks.some((p) => p.id === id)),
    period: periods.some((p) => p.id === period) ? (period as PeriodId) : defaultSearch.period,
  }
}

/** Only what differs from the defaults, so the address stays short. */
export function searchToParams(search: JobSearch): Record<string, string | undefined> {
  const changed = <K extends 'min' | 'max' | 'period'>(key: K) =>
    search[key] === defaultSearch[key] ? undefined : String(search[key])
  return {
    terms: search.terms || undefined,
    salary: search.salary ? undefined : 'off',
    min: changed('min'),
    max: changed('max'),
    perks: search.perks.join(',') || undefined,
    period: changed('period'),
  }
}

/** Version 1 saved whole Google queries. Turn the text back into a search. */
export function searchFromV1Query(text: string): JobSearch {
  const range = text.match(/(\d+)\.\.(\d*)/)
  const terms = text
    .replace(/\(\s*site:.*?\)/g, ' ')
    .replace(/\b(?:site|before|after):\S+/g, ' ')
    .replace(/\d+\.\.\d*/g, ' ')
  const found = perks.filter((p) => terms.toLowerCase().includes(p.label.toLowerCase()))
  return {
    ...defaultSearch,
    terms: found.reduce((t, p) => t.replace(new RegExp(p.label, 'i'), ' '), terms).replace(/\s+/g, ' ').trim(),
    perks: found.map((p) => p.id),
    min: range ? Number(range[1]) : defaultSearch.min,
    max: range?.[2] ? Number(range[2]) : defaultSearch.max,
  }
}
