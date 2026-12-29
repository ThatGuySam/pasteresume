// Drives the built site in a real browser. Usage: node test/browser/check.mjs URL [screenshot folder]
import { strToU8, zipSync } from 'fflate'
import { chromium } from 'playwright-core'

const [base, shots] = process.argv.slice(2)
let failed = 0
const check = (name, ok, detail = '') => {
  if (!ok) failed++
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ` ${JSON.stringify(detail)}`}`)
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', args: ['--no-sandbox'] })
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ['clipboard-read', 'clipboard-write'] })
const page = await context.newPage()
page.setDefaultTimeout(8000)
const errors = []
const outside = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
page.on('request', (r) => { if (!r.url().startsWith(base) && !/^(data|blob):/.test(r.url())) outside.push(r.url()) })
const shot = (name) => shots && page.screenshot({ path: `${shots}/${name}.png`, fullPage: true })
const row = (label) => page.locator('.copy', { has: page.locator('.label', { hasText: new RegExp(`^${label}$`) }) }).first()
const clip = () => page.evaluate(() => navigator.clipboard.readText())
// Ask the page itself: page.url() can lag behind history changes.
let here = ''
const look = async () => (here = await page.evaluate(() => location.href))
const param = (key) => new URL(here).searchParams.get(key)

await page.goto(base)
await shot('1-first-visit')
await page.getByRole('button', { name: 'Get my answers' }).click()
check('asks for a resume when empty', await page.getByText('Paste your resume first').waitFor().then(() => true, () => false))
await page.getByRole('button', { name: 'Try a sample' }).click()
await row('Email').click()
check('copies an answer', (await clip()) === 'jordan.rivera@example.com', await clip())
await shot('2-answers')
check('resume is not in the address', !/jordan/i.test(here), here)

// Back and Forward
await page.getByRole('button', { name: 'Work', exact: true }).click()
await look()
check('group is in the address', param('group') === 'work', here)
await page.getByRole('button', { name: 'Education', exact: true }).click()
await page.goBack()
await look()
check('Back returns to Work', param('group') === 'work' && (await page.locator('h2', { hasText: /^Work$/ }).count()) === 1, here)
await page.goBack()
await look()
check('Back again shows all', !param('group') && (await row('Email').isVisible()), here)

// Custom answers
await page.getByRole('button', { name: 'Will you need visa sponsorship?' }).click()
await page.getByRole('textbox', { name: 'Answer', exact: true }).fill('No, now')
await page.goBack()
await page.goForward()
check('a half-written answer survives Back and Forward', (await page.getByRole('textbox', { name: 'Answer', exact: true }).inputValue()) === 'No, now')
await page.getByRole('textbox', { name: 'Answer', exact: true }).fill('No, now or later.')
await shot('3-add-answer')
await page.getByRole('button', { name: 'Save', exact: true }).click()
await page.getByRole('button', { name: 'My answers' }).click()
await page.locator('.copy').first().click()
check('saves and copies a custom answer', (await clip()) === 'No, now or later.', await clip())
await page.getByRole('button', { name: 'Edit Will you need visa sponsorship?' }).click()
await page.getByRole('button', { name: 'Delete', exact: true }).click()
check('deletes it', await page.getByText('You have not added any answers yet').isVisible())
await page.getByRole('button', { name: 'Undo' }).click()
check('undo brings it back', (await page.locator('.copy').count()) === 1)

// Editing a parsed answer, then reload
await page.getByRole('button', { name: 'All', exact: true }).click()
await page.getByRole('button', { name: 'Edit Phone' }).click()
await page.locator('#answer-value').fill('918-555-9999')
await page.getByRole('button', { name: 'Save', exact: true }).click()
await page.waitForFunction(() => !location.search.includes('edit'))
await page.goto(base)
await row('Phone').click()
check('edits survive a reload', (await clip()) === '918-555-9999', await clip())
await page.getByRole('searchbox').fill('tulsa')
await look()
check('find is in the address without a Back step', param('find') === 'tulsa', here)
await page.getByRole('searchbox').fill('')

// Real files
const printer = await context.newPage()
await printer.setContent(`<body style="font:14px Arial"><h1>Robin Welder</h1><p>robin@example.com | (405) 555-0111 | <a href="https://www.linkedin.com/in/robin-example">LinkedIn</a></p>
<h2>EXPERIENCE</h2><div style="display:flex;justify-content:space-between"><b>Lead Welder, Steel Works Inc.</b><span>Jan 2020 – Present</span></div><ul><li>Built bridges for the state highway department, finishing every one of the eleven projects early and under the agreed budget</li><li>Trained six apprentices</li></ul>
<div style="display:flex;justify-content:space-between"><b>Welder, Iron Shop LLC</b><span>May 2016 – Dec 2019</span></div><ul><li>Repaired farm equipment</li></ul><h2>SKILLS</h2><p>MIG, TIG, Blueprint reading</p></body>`)
const pdf = await printer.pdf({ format: 'Letter' })
await printer.close()
const upload = async (name, mimeType, buffer) => {
  await page.goto(`${base}/?resume=1`)
  await page.locator('input[type=file]').setInputFiles({ name, mimeType, buffer: Buffer.from(buffer) })
}
await upload('robin.pdf', 'application/pdf', pdf)
await Promise.race([row('Full name').waitFor(), page.getByRole('alert').waitFor()]).catch(() => {})
if (await page.getByRole('alert').count()) console.log('alert:', await page.getByRole('alert').textContent(), errors)
await row('Full name').click()
check('reads a PDF', (await clip()) === 'Robin Welder', await clip())
const facts = async () => page.locator('.answer').evaluateAll((els) => els.map((e) => `${e.querySelector('.label').textContent}=${e.querySelector('.value').textContent}`))
const read = await facts()
for (const want of ['Email=robin@example.com', 'LinkedIn=https://www.linkedin.com/in/robin-example', 'Job title=Lead Welder', 'Company=Steel Works Inc.', 'Start date=Jan 2020', 'Company=Iron Shop LLC', 'Skills=MIG, TIG, Blueprint reading']) check(`PDF: ${want}`, read.includes(want), read)
check('custom answers survive a new resume', read.some((f) => f.includes('No, now or later.')))

const p = (t, list) => `<w:p>${list ? '<w:pPr><w:numPr/></w:pPr>' : ''}<w:r><w:t xml:space="preserve">${t}</w:t></w:r></w:p>`
const wrapXml = (tag, body) => strToU8(`<?xml version="1.0"?><w:${tag} xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${body}</w:${tag}>`)
await upload('casey.docx', '', zipSync({
  'word/document.xml': wrapXml('document', `<w:body>${p('Experience')}${p('Line Cook')}${p('Diner Co')}${p('2018 - 2021')}${p('Ran the grill', true)}</w:body>`),
  'word/header1.xml': wrapXml('hdr', p('Casey Cook') + p('casey@example.com')),
}))
await row('Company').waitFor()
const docx = await facts()
for (const want of ['Full name=Casey Cook', 'Email=casey@example.com', 'Job title=Line Cook', 'Company=Diner Co', 'Description=• Ran the grill']) check(`Word: ${want}`, docx.includes(want), docx)
await upload('broken.pdf', 'application/pdf', 'not a pdf')
check('explains a broken file', await page.getByRole('alert').isVisible().catch(() => false) || (await page.getByRole('alert').waitFor().then(() => true, () => false)))

// Jobs
await page.goto(`${base}/jobs`)
await page.getByRole('textbox', { name: 'Job' }).fill('Marketing Director')
await page.getByLabel('Remote').check()
await shot('4-jobs-form')
await page.getByRole('button', { name: 'Show searches' }).click()
check('lists a year of months', (await page.locator('.search-row').count()) === 12)
await page.getByLabel('3 months').check()
await look()
check('a 3 month search covers a year in 4', (await page.locator('.search-row').count()) === 4 && param('period') === '3m', here)
await shot('5-jobs-results')
check('phones show searches first', await page.getByRole('heading', { name: 'Your answers' }).isHidden())
await page.getByRole('button', { name: 'Your answers' }).click()
await page.locator('.mini', { hasText: 'Email' }).click()
check('copies an answer beside the searches', (await clip()) === 'casey@example.com', await clip())
await look()
check('the open side is in the address', param('panel') === 'answers', here)
await shot('7-jobs-answers-phone')
await page.goBack()
check('Back returns to the searches', await page.locator('.site-link').first().isVisible())
await page.setViewportSize({ width: 1280, height: 800 })
check('wide screens show both', (await page.locator('.site-link').first().isVisible()) && (await page.locator('.mini').first().isVisible()))
if (shots) await page.screenshot({ path: `${shots}/8-jobs-sidebar.png` })
await page.setViewportSize({ width: 390, height: 844 })
const salary = page.getByLabel('Only posts that mention pay')
const link = () => page.locator('.site-link').nth(1).getAttribute('href')
const withSalary = await link()
await salary.uncheck()
await look()
check('salary can be turned off', withSalary.includes('salary') && !(await link()).includes('salary') && param('salary') === 'off', here)
await shot('9-jobs-salary-off')
await page.goBack()
check('Back turns salary on again', (await salary.isChecked()) && (await link()) === withSalary)
const row2 = await page.locator('.search-row').nth(1).locator('a').evaluateAll((links) => links.map((a) => new URL(a.href).searchParams.get('q')))
check('each link searches one hiring site', row2.length === 6 && row2.every((q) => q.split('site:').length === 2 && !q.includes('..')) && new Set(row2).size === 6, row2)
const href = await page.locator('.search-row').nth(1).locator('a').first().getAttribute('href')
check('links to Google with both dates', /^https:\/\/www\.google\.com\/search\?q=Marketing\+Director\+Remote.*before.*after/.test(href), href)
await page.goBack()
await look()
check('Back returns to months', (await page.locator('.search-row').count()) === 12 && !param('period'), here)
await page.goBack()
check('Back returns to the filled form', (await page.getByRole('textbox', { name: 'Job' }).inputValue()) === 'Marketing Director')
await page.goto(`${base}/jobs`)
await page.locator('.site-link').first().waitFor()
await look()
check('a plain visit restores the last search into the address', param('terms') === 'Marketing Director' && param('show') === '1', here)

const script = await page.locator('astro-island').getAttribute('component-url')
const cached = async (path) => (await context.request.get(base + path)).headers()['cache-control']
check('page scripts are cached', (await cached(script)).includes('immutable'))
check('a missing script is not remembered', (await cached('/_astro/gone.js')) === 'no-store')

// Someone who last used version 1
const old = await browser.newContext()
const oldPage = await old.newPage()
await oldPage.goto(`${base}/privacy`)
await oldPage.evaluate(() => localStorage.setItem('queries:abc', JSON.stringify({ text: 'nurse 60000..90000 ( site:greenhouse.io )', date: 5 })))
await oldPage.goto(`${base}/jobs`)
check('keeps a version 1 search', await oldPage.locator('.site-link').first().waitFor().then(() => oldPage.url().includes('terms=nurse'), () => false), oldPage.url())

// A slow connection: fill the page in before its code arrives
const slow = await browser.newContext()
const slowPage = await slow.newPage()
await slowPage.route('**/_astro/*.js', async (route) => {
  await new Promise((done) => setTimeout(done, 700))
  await route.continue()
})
await slowPage.goto(base, { waitUntil: 'commit' })
await slowPage.locator('#resume-text').fill('Early Bird\nearly@example.com')
await slowPage.getByRole('button', { name: 'Get my answers' }).click()
check('keeps a resume pasted before the page is ready', await slowPage.getByText('early@example.com').waitFor().then(() => true, () => false))
await slowPage.goto(`${base}/jobs`, { waitUntil: 'commit' })
await slowPage.getByRole('textbox', { name: 'Job' }).fill('Baker')
await slowPage.getByLabel('Remote').check()
await slowPage.getByRole('button', { name: 'Show searches' }).click()
check('keeps a job search entered before the page is ready', await slowPage.getByRole('heading', { name: 'Baker, Remote' }).waitFor().then(() => true, () => false), slowPage.url())

if (shots) {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto(base)
  await shot('6-desktop-dark')
}
check('nothing was sent to another site', !outside.length, outside)
check('no page errors', !errors.length, errors)
await browser.close()
console.log(failed ? `${failed} failed` : 'all passed')
process.exit(failed ? 1 : 0)
