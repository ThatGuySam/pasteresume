// Reads a dropped file into plain text inside the browser. The PDF reader is
// large, so it is only downloaded when someone picks a PDF.

export class FileProblem extends Error {}

export async function readResumeFile(file: File): Promise<string> {
  const name = file.name.toLowerCase()
  if (file.size > 20_000_000) throw new FileProblem('That file is over 20 MB. Try a smaller one, or paste the text.')
  if (name.endsWith('.pdf') || file.type === 'application/pdf') return readPdf(await file.arrayBuffer())
  if (name.endsWith('.docx')) return readDocx(new Uint8Array(await file.arrayBuffer()))
  if (/\.(?:txt|md|text)$/.test(name) || file.type.startsWith('text/')) return file.text()
  if (/\.(?:doc|pages|odt|rtf)$/.test(name)) throw new FileProblem('This file type can’t be read here. Save it as a PDF or .docx, or paste the text.')
  throw new FileProblem('Choose a PDF, .docx or text file, or paste the text.')
}

export interface PdfItem {
  text: string
  x: number
  y: number
  width: number
  size: number
}

async function readPdf(data: ArrayBuffer): Promise<string> {
  const [pdfjs, worker] = await Promise.all([
    import('pdfjs-dist/legacy/build/pdf.mjs'),
    import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
  ])
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  const task = pdfjs.getDocument({ data })
  let doc: Awaited<typeof task.promise>
  try {
    doc = await task.promise
  } catch (error) {
    if ((error as Error)?.name === 'PasswordException') throw new FileProblem('This PDF has a password. Save a copy without one, or paste the text.')
    throw new FileProblem('This PDF could not be opened. Try pasting the text.')
  }
  try {
    const pages: string[] = []
    const links = new Set<string>()
    for (let n = 1; n <= Math.min(doc.numPages, 20); n++) {
      const page = await doc.getPage(n)
      const [content, annotations] = await Promise.all([page.getTextContent(), page.getAnnotations()])
      const items: PdfItem[] = []
      for (const item of content.items) {
        if (!('str' in item) || !item.str.trim()) continue
        const [, , c, d, x, y] = item.transform
        items.push({ text: item.str, x, y, width: item.width, size: Math.hypot(c, d) || 10 })
      }
      pages.push(layoutText(items))
      for (const a of annotations) if (typeof a.url === 'string' && /^https?:/.test(a.url)) links.add(a.url)
    }
    const text = pages.join('\n')
    if (text.replace(/\s/g, '').length < 40) {
      throw new FileProblem('This PDF is a picture, so there is no text to read. Open it, select the text if you can, and paste it. Otherwise use the original document.')
    }
    return addHiddenLinks(text, [...links])
  } finally {
    await task.destroy()
  }
}

/** Resumes often show "LinkedIn" with the address only in the link. Put profile addresses in the header. */
export function addHiddenLinks(text: string, links: string[]): string {
  const missing = links.filter((link) => {
    const bare = link.replace(/^https?:\/\/(?:www\.)?|\/$/g, '')
    return /linkedin\.com\/in\/|github\.com\/[\w-]+\/?$/i.test(link) && !text.includes(bare)
  })
  if (!missing.length) return text
  const [first, ...rest] = text.split('\n')
  return [first, missing.join(' | '), ...rest].join('\n')
}

interface Segment {
  text: string
  start: number
  end: number
  y: number
  size: number
}

/** Rebuild reading order from positions, including two-column resumes. */
export function layoutText(items: PdfItem[]): string {
  const segments = toSegments(items)
  if (!segments.length) return ''
  const column = findColumn(segments)
  if (column === undefined) return linesFrom(segments)

  const right = segments.filter((s) => s.start >= column.x - 3)
  const top = Math.max(...column.members.map((s) => s.y))
  const above = segments.filter((s) => s.y > top + s.size * 0.5)
  const below = segments.filter((s) => !above.includes(s))
  const sides = [below.filter((s) => !right.includes(s)), below.filter((s) => right.includes(s))]
  // The side with the largest type usually holds the name, so read it first.
  const biggest = (side: Segment[]) => Math.max(0, ...side.map((s) => s.size))
  if (!above.length && biggest(sides[1]) > biggest(sides[0]) * 1.2) sides.reverse()
  return [above, ...sides].filter((s) => s.length).map(linesFrom).join('\n\n')
}

function toSegments(items: PdfItem[]): Segment[] {
  const rows: PdfItem[][] = []
  for (const item of [...items].sort((a, b) => b.y - a.y || a.x - b.x)) {
    const row = rows[rows.length - 1]
    if (row && Math.abs(row[0].y - item.y) < Math.min(row[0].size, item.size) * 0.4) row.push(item)
    else rows.push([item])
  }
  const segments: Segment[] = []
  for (const row of rows) {
    let current: Segment | undefined
    for (const item of row.sort((a, b) => a.x - b.x)) {
      const gap = current ? item.x - current.end : 0
      if (!current || gap > item.size * 0.42) {
        current = { text: item.text, start: item.x, end: item.x + item.width, y: item.y, size: item.size }
        segments.push(current)
        continue
      }
      const spaced = gap > item.size * 0.15 && !current.text.endsWith(' ') && !item.text.startsWith(' ')
      current.text += (spaced ? ' ' : '') + item.text
      current.end = Math.max(current.end, item.x + item.width)
      current.size = Math.max(current.size, item.size)
    }
  }
  return segments
}

/**
 * A second column is many segments that start at the same x with almost nothing
 * running across that line. Right-aligned dates start at different places, so
 * they do not count.
 */
function findColumn(segments: Segment[]): { x: number; members: Segment[] } | undefined {
  const left = Math.min(...segments.map((s) => s.start))
  const right = Math.max(...segments.map((s) => s.end))
  const width = right - left
  let best: { x: number; members: Segment[] } | undefined
  for (const candidate of segments) {
    const x = candidate.start
    if (x < left + width * 0.2 || x > left + width * 0.8) continue
    const members = segments.filter((s) => Math.abs(s.start - x) < 3)
    if (members.length < 6 || members.length <= (best?.members.length ?? 0)) continue
    const top = Math.max(...members.map((s) => s.y))
    const bottom = Math.min(...members.map((s) => s.y))
    const inside = segments.filter((s) => s.y <= top + 1 && s.y >= bottom - 1)
    const crossing = inside.filter((s) => s.start < x - 3 && s.end > x + 3)
    const beside = inside.filter((s) => s.end <= x)
    const letters = members.reduce((n, s) => n + s.text.length, 0) / members.length
    if (crossing.length > inside.length * 0.05 || beside.length < 4 || letters < 8) continue
    // Dates in their own left-aligned column belong with the line they sit on.
    if (members.filter((s) => /\b(?:19|20)\d{2}\b/.test(s.text) && s.text.length < 28).length > members.length * 0.5) continue
    best = { x, members }
  }
  return best
}

function linesFrom(segments: Segment[]): string {
  const rows: Segment[][] = []
  for (const s of [...segments].sort((a, b) => b.y - a.y || a.start - b.start)) {
    const row = rows[rows.length - 1]
    if (row && Math.abs(row[0].y - s.y) < Math.min(row[0].size, s.size) * 0.4) row.push(s)
    else rows.push([s])
  }
  const steps = rows.slice(1).map((row, i) => rows[i][0].y - row[0].y).sort((a, b) => a - b)
  const usual = steps[Math.floor(steps.length * 0.4)] ?? 0
  return rows
    .map((row, i) => {
      const text = row.sort((a, b) => a.start - b.start).map((s) => s.text.trim()).join('\t')
        // A bullet symbol is its own segment. Keep it attached to its line.
        .replace(/^([•●▪■◦‣○*–-])\t/, '$1 ')
      const gap = i > 0 && usual > 0 && rows[i - 1][0].y - row[0].y > usual * 1.35
      return (gap ? '\n' : '') + text
    })
    .join('\n')
}

async function readDocx(data: Uint8Array): Promise<string> {
  const { unzipSync, strFromU8 } = await import('fflate')
  let files: Record<string, Uint8Array>
  try {
    files = unzipSync(data, { filter: (f) => /^word\/(?:document\d*|header\d+|_rels\/document\d*\.xml)\.?(?:xml|rels)$/.test(f.name) && f.originalSize < 30_000_000 })
  } catch {
    throw new FileProblem('This .docx could not be opened. Try pasting the text.')
  }
  const main = Object.keys(files).find((f) => /^word\/document\d*\.xml$/.test(f))
  if (!main) throw new FileProblem('This .docx could not be opened. Try pasting the text.')
  const headers = Object.keys(files).filter((f) => /^word\/header/.test(f)).sort()
  const rels = Object.keys(files).find((f) => f.endsWith('.rels'))
  const links = rels ? [...strFromU8(files[rels]).matchAll(/Target="(https?:[^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&')) : []
  // Word headers repeat on each page type, so keep each distinct line once.
  const headerText = [...new Set(headers.flatMap((f) => docxText(strFromU8(files[f])).split('\n')).filter((l) => l.trim()))].join('\n')
  const text = [headerText, docxText(strFromU8(files[main]))].filter(Boolean).join('\n')
  if (!text.trim()) throw new FileProblem('No text was found in this .docx. Try pasting the text.')
  return addHiddenLinks(text, links)
}

/** Paragraphs become lines, and list items keep a bullet. */
export function docxText(xml: string): string {
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  const lines: string[] = []

  const paragraphText = (p: Element) => {
    let text = ''
    const walk = (node: Element) => {
      for (const child of Array.from(node.children)) {
        const tag = child.localName
        if (tag === 'Fallback' || tag === 'del' || tag === 'txbxContent') continue
        if (tag === 't') text += child.textContent ?? ''
        else if (tag === 'tab' && node.localName === 'r') text += '\t'
        else if (tag === 'br' || tag === 'cr') text += '\n'
        else if (tag === 'noBreakHyphen') text += '-'
        else walk(child)
      }
    }
    walk(p)
    return text
  }

  const visit = (node: Element) => {
    for (const child of Array.from(node.children)) {
      const tag = child.localName
      if (tag === 'Fallback') continue
      if (tag === 'p') {
        const bullet = child.getElementsByTagNameNS('*', 'numPr').length > 0
        const text = paragraphText(child)
        lines.push(bullet && text.trim() ? `• ${text.trim()}` : text)
        // Text boxes sit inside a paragraph but read as their own block.
        for (const box of Array.from(child.getElementsByTagNameNS('*', 'txbxContent'))) {
          if (!insideFallback(box)) visit(box)
        }
      } else visit(child)
    }
  }
  if (doc.documentElement) visit(doc.documentElement)
  return lines.join('\n')
}

function insideFallback(node: Element): boolean {
  for (let p = node.parentElement; p; p = p.parentElement) if (p.localName === 'Fallback') return true
  return false
}
