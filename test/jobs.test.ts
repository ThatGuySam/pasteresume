import { expect, test } from 'vitest'
import { buildQuery, defaultSearch, googleUrl, periods, searchFromParams, searchFromV1Query, searchToParams, searchWindows } from '../src/lib/jobs'

const now = new Date(2026, 11, 29)
const search = { ...defaultSearch, terms: 'marketing director', perks: ['remote'] }

test('monthly searches start with the month in progress', () => {
  const rows = searchWindows('1m', now)
  expect(rows).toHaveLength(12)
  expect(rows[0]).toEqual({ label: 'December 2026, so far', after: '2026-11-30', before: undefined })
  expect(rows[1]).toEqual({ label: 'November 2026', after: '2026-10-31', before: '2026-12-01' })
})

test('longer periods cover several months in one search', () => {
  expect(searchWindows('3m', now)[0]).toEqual({ label: 'Oct to Dec 2026, so far', after: '2026-09-30', before: undefined })
  expect(searchWindows('2m', new Date(2027, 0, 5))[0].label).toBe('Dec 2026 to Jan 2027, so far')
  expect(searchWindows('1w', now)[1]).toEqual({ label: 'Dec 16 to Dec 22, 2026', after: '2026-12-15', before: '2026-12-23' })
})

test('windows leave no day uncovered', () => {
  for (const { id } of periods) {
    const rows = searchWindows(id, now)
    for (let i = 1; i < rows.length; i++) {
      // The older window's last day is the day the newer window comes "after".
      const lastDay = new Date(`${rows[i].before}T12:00`)
      lastDay.setDate(lastDay.getDate() - 1)
      expect(lastDay.toLocaleDateString('en-CA')).toBe(rows[i - 1].after)
    }
  }
})

test('builds the Google search', () => {
  const query = buildQuery(search, searchWindows('1m', now)[1])
  expect(query).toBe('marketing director Remote $70000..$250000 ( site:greenhouse.io OR site:breezy.hr OR site:jobs.lever.co OR site:apply.workable.com OR site:bamboohr.com OR site:jobs.ashbyhq.com ) before:2026-12-01 after:2026-10-31')
  expect(new URL(googleUrl(query)).searchParams.get('q')).toBe(query)
  expect(buildQuery({ ...search, salary: false })).not.toContain('..')
  expect(buildQuery({ ...search, max: 5_000_000 })).toContain('$70000..$900000')
})

test('a search survives the trip through the address bar', () => {
  const full = { terms: 'nurse & "night shift"', salary: false, min: 50_000, max: 120_000, perks: ['remote', '401k'], period: '6m' as const }
  const params = new URLSearchParams(Object.entries(searchToParams(full)).filter((e): e is [string, string] => !!e[1]))
  expect(searchFromParams(new URLSearchParams(params.toString()))).toEqual(full)
  expect(searchFromParams(new URLSearchParams('period=nope&min=abc&perks=x'))).toEqual(defaultSearch)
})

test('reads searches saved by version 1', () => {
  expect(searchFromV1Query('Marketing Director Remote 80000..200000 ( site:greenhouse.io OR site:breezy.hr )')).toEqual({
    ...defaultSearch, terms: 'Marketing Director', perks: ['remote'], min: 80_000, max: 200_000,
  })
})
