// Turns resume text into structured data with rules only: no model, no network.
// Every rule has to survive messy pasted text, so when unsure we keep the
// person's words and leave a field empty instead of guessing.

export interface Job {
  title: string
  company: string
  location: string
  start: string
  end: string
  description: string
}

export interface School {
  school: string
  degree: string
  field: string
  location: string
  start: string
  end: string
  gpa: string
}

export interface Resume {
  name: string
  headline: string
  email: string
  phone: string
  location: string
  links: string[]
  summary: string
  jobs: Job[]
  schools: School[]
  skills: string[]
  other: { heading: string; text: string }[]
}

type SectionId = 'summary' | 'work' | 'education' | 'skills' | 'other'

const headings: [SectionId, RegExp][] = [
  ['summary', /^(?:(?:professional|career|executive|personal)\s+)?(?:summary|profile|objective|statement)(?:\s+of\s+qualifications)?$|^about(?:\s+me)?$|^summary\s+of\s+qualifications$/],
  ['work', /^(?:(?:professional|work|relevant|employment|career|industry|job|additional|other|teaching|clinical|military|leadership|selected|recent)\s+)*(?:experience|employment|history|background)(?:\s+history)?$|^(?:work|employment|experience)\s*(?:&|and)\s*(?:experience|leadership|projects)$|^internships?$/],
  ['education', /^education(?:al)?(?:\s+(?:background|history|qualifications|experience))?$|^education\s*(?:&|and|\/)\s*(?:training|certifications?|credentials|honou?rs|licensure)$|^academic\s+(?:background|history|qualifications|experience)$|^(?:professional\s+)?(?:training\s*(?:&|and)\s*)?education$/],
  ['skills', /^(?:(?:technical|key|core|professional|relevant|hard|soft|computer|additional|other|top)\s+)*(?:skills|competencies|proficiencies|technologies|expertise|strengths)(?:\s*(?:&|and|\/)\s*(?:tools|technologies|expertise|interests|abilities|competencies|software))?$|^areas?\s+of\s+expertise$|^(?:tools|technologies)(?:\s*(?:&|and)\s*(?:tools|technologies))?$|^skill\s*set$/],
  ['other', /^(?:(?:professional|personal|selected|key|academic|relevant|side|notable|open source|community|spoken|foreign)\s+)*(?:projects|certifications?|certificates|licen[sc]es?|credentials|awards?|honou?rs|achievements|accomplishments|publications|presentations|patents|languages|interests|hobbies|activities|community|endorsements?|testimonials?|recommendations|recognition|affiliations|memberships|associations|volunteer(?:ing)?|service|involvement|training|courses|coursework|references|research|contact|details|information|links|portfolio)(?:\s+(?:experience|work|development|details|information|activities|service|me))?(?:\s*(?:&|and|,|\/)\s*(?:certifications?|licen[sc]es?|awards?|honou?rs|activities|interests|achievements|memberships|affiliations|publications|recognition|service|training|languages))*$/],
]

const months = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?'
const year = `(?:19|20)\\d{2}`
const datePoint = `(?:(?:${months})\\.?,?\\s*(?:${year}|['’]\\d{2})|(?:spring|summer|fall|autumn|winter)\\s+${year}|(?:0?[1-9]|1[0-2])\\s?[/.]\\s?(?:${year}|\\d{2}(?!\\d))|${year}[-/.](?:0[1-9]|1[0-2])(?!\\d)|${year})`
const now = `(?:present|current(?:ly)?|now|today|ongoing)`
const rangeSource = `(${datePoint}|(?:${months})\\.?)\\s*(?:[-–—−~]+|\\bto\\b|\\buntil\\b|\\bthrough\\b)\\s*(${datePoint}|${now})`
const rangePattern = new RegExp(`(?<![\\w/])[(\\[]?\\s*${rangeSource}(?!\\w)\\s*[)\\]]?`, 'i')
const singleDate = new RegExp(`(?<![\\w/])\\(?(?:expected\\s*:?\\s*|graduat(?:ed|ion)(?:\\s+date)?\\s*:?\\s*)?(${datePoint})(?!\\w)\\)?`, 'i')

const emailPattern = /[\p{L}\d._%+-]+@[\p{L}\d-]+(?:\.[\p{L}\d-]+)*\.\p{L}{2,}/iu
const phonePattern = /(?<![\w/.-])(?:\+\d{1,3}[\s.-]?)?(?:\(\d{2,4}\)|\d{2,4})[\s./-]?\d{3,4}[\s.-]?\d{3,4}(?:\s*(?:x|ext\.?)\s*\d{1,5})?(?![\w-])/i
const linkPattern = /(?<![@\p{L}\d._-])(?:https?:\/\/[^\s|•,;<>()]+|(?:www\.)?(?:[a-z\d-]+\.)+(?:com|org|net|io|dev|me|co|us|app|ai|design|tech|info|edu|gov|xyz|site|page|uk|ca|blog|studio|works)(?![\p{L}\d])(?:\/[^\s|•,;<>()]*)?)/giu

const titleWords = /\b(?:engineer|developer|manager|director|designer|analyst|specialist|coordinator|assistant|associate|consultant|administrator|architect|lead|leader|head|officer|president|vp|founder|owner|partner|intern|supervisor|technician|representative|rep|nurse|rn|lpn|cna|teacher|instructor|professor|tutor|lecturer|writer|editor|producer|clerk|cashier|server|bartender|barista|cook|chef|driver|operator|mechanic|electrician|plumber|welder|carpenter|accountant|bookkeeper|auditor|recruiter|planner|strategist|scientist|researcher|programmer|advisor|adviser|agent|buyer|attorney|lawyer|paralegal|secretary|receptionist|therapist|counselor|physician|pharmacist|dentist|host|hostess|crew|member|foreman|superintendent|inspector|trainer|coach|captain|sergeant|marketer|copywriter|photographer|videographer|artist|ceo|cto|cfo|coo|cmo|executive|principal|staff|apprentice|volunteer|caregiver|aide|worker|laborer|janitor|custodian|dispatcher|estimator|controller|treasurer|evangelist|advocate|fellow|resident|sales|webmaster|tester|librarian|ambassador|stocker|picker|packer|loader|greeter|handler|baker|landscaper|cleaner|housekeeper|nanny|guard|deputy|firefighter|paramedic|medic|hygienist|stylist|barber|machinist|painter|installer|roofer|assembler|merchandiser|organizer|facilitator|interpreter|translator|pilot|attendant|waiter|waitress|busser|dishwasher|shopper|tech|phlebotomist)s?\b/i
const companyWords = /\b(?:inc|llc|l\.l\.c|ltd|corp|corporation|company|co|group|holdings|gmbh|plc|bank|hospital|clinic|university|college|school|schools|institute|foundation|agency|studios?|labs?|technologies|solutions|systems|services|partners|associates|restaurant|cafe|store|district|department|church|center|centre|airlines|energy|health|healthcare|media|software|consulting|industries)\b\.?/i
const schoolWords = /\b(?:(?:technology|technical|tech|career|vocational)\s+cent(?:er|re)|vo-?tech|university|college|institute|school|academy|polytechnic|universit[àéäy]\w*|universidad|bootcamp|seminary|conservatory)\b/i
const degreeWords = /\b(?:associate(?:['’]?s)?(?:\s+(?:of|in|degree)\b)|bachelor(?:['’]?s)?|master(?:['’]?s)?|doctor(?:ate)?|ph\.?\s?d|m\.?b\.?a|b\.?\s?sc?|b\.?\s?a|b\.?f\.?a|b\.?b\.?a|b\.?eng|b\.?s\.?n|b\.?tech|m\.?\s?sc?|m\.?\s?a|m\.?f\.?a|m\.?ed|m\.?eng|m\.?p\.?h|m\.?s\.?w|a\.?a\.?s?|a\.?s|j\.?d|m\.?d|g\.?e\.?d|(?:high\s+school\s+)?diploma|certificate|minor)(?![\w])\.?/i
const states = 'AL|AK|AZ|AR|CA|CO|CT|DE|DC|FL|GA|HI|ID|IL|IN|IA|KS|KY|LA|ME|MD|MA|MI|MN|MS|MO|MT|NE|NV|NH|NJ|NM|NY|NC|ND|OH|OK|OR|PA|PR|RI|SC|SD|TN|TX|UT|VT|VA|WA|WV|WI|WY|AB|BC|MB|NB|NL|NS|ON|PE|QC|SK'
const stateNames = 'Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming'
const countries = 'USA|U\\.S\\.A?\\.?|United States|Canada|UK|United Kingdom|England|Scotland|Wales|Ireland|India|Germany|France|Spain|Portugal|Italy|Netherlands|Belgium|Switzerland|Austria|Sweden|Norway|Denmark|Finland|Poland|Mexico|Brazil|Argentina|Colombia|Chile|Australia|New Zealand|Singapore|Japan|China|Philippines|Nigeria|Kenya|South Africa|Israel|Turkey|Ukraine|Pakistan|Bangladesh|UAE'
const cityWord = `\\p{Lu}[\\p{L}.'’-]*`
const locationPattern = new RegExp(`(${cityWord}(?:\\s${cityWord}){0,3}),\\s*((?:${states})\\b(?:\\s+\\d{5}(?:-\\d{4})?)?|(?:${stateNames}|${countries})(?!\\s+\\p{Lu}))(?:,\\s*(?:${countries}))?(?![\\p{L}])`, 'u')
const workMode = /^(?:fully\s+)?(?:remote|hybrid|on-?site)(?:\s*[-,(].*)?$/i

const bulletPattern = /^\s*(?:[•●▪■◦‣⁃∙·○◆◇►▸➢➤✓✔*]|[-–—](?=\s)|o(?=\s{1,}\p{Lu})|\d{1,2}[.)](?=\s))\s*/u
const isBullet = (line: string) => bulletPattern.test(line)
const stripBullet = (line: string) => line.replace(bulletPattern, '').trim()
const words = (text: string) => text.split(/\s+/).filter(Boolean)
const trimEdges = (text: string) => text.replace(/^[\s,|•·–—:;/()-]+|[\s,|•·–—:;/(-]+$/g, '').trim()

export function cleanText(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/[\u00ad\u200b-\u200f\u2060\ufeff]/g, '')
    .replace(/[\u00a0\u2000-\u200a\u202f]/g, ' ')
    // Markdown: headings, bold and links.
    .replace(/^#{1,6}[ \t]+/gm, '')
    .replace(/(\*\*|__)(?=\S)([^\n]*?\S)\1/g, '$2')
    .replace(/\[([^\]\n]{1,200})\]\((https?:[^)\s]{1,500}|mailto:[^)\s]{1,200})\)/g, (_, label, link) => (link.startsWith('mailto:') || link.includes(label) ? label.includes('@') ? label : link : `${label} ${link}`))
    .replace(/[\ufb00-\ufb06]/g, (c) => c.normalize('NFKC'))
    .replace(/[\uf0a7\uf0b7\uf076\uf0d8]/g, '•') // Word's private-use bullets
    // LinkedIn exports add page numbers and "(2 years 3 months)" after dates.
    .replace(/^[ \t]*page \d+ of \d+[ \t]*(?:\n|$)/gim, '')
    .replace(/^(?=[ \t]*\d)[ \t]*(?:\d+ (?:years?|yrs?))?[ \t]*(?:\d+ (?:months?|mos?))?[ \t]*(?:\n|$)/gim, '')
    .replace(/[ \t]*[(·]\s*(?:\d+ (?:years?|yrs?)\s*)?(?:\d+ (?:months?|mos?))?\s*\)?[ \t]*$/gim, (m) => (/\d/.test(m) ? '' : m))
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    // Real resumes are far shorter. The limits keep odd input from freezing the page.
    .slice(0, 100_000)
    .replace(/[^\n]{400,600}(?:\s|(?=[^\n]))/g, '$&\n')
    .trim()
}

function headingOf(line: string): SectionId | undefined {
  let text = trimEdges(line.replace(/[_=*#~]{1,}/g, ' '))
  // "E X P E R I E N C E" and "W O R K   H I S T O R Y"
  if (/^(?:\p{L}\s)+\p{L}$/u.test(text.replace(/\s{2,}/g, ' '))) {
    text = text.split(/\s{2,}/).map((word) => word.replace(/\s/g, '')).join(' ')
  }
  if (text.length > 45 || words(text).length > 6) return undefined
  const plain = text.toLowerCase().replace(/\s+/g, ' ')
  return headings.find(([, pattern]) => pattern.test(plain))?.[0]
}

const codeLanguages = /\b(?:javascript|typescript|python|java|ruby|php|swift|kotlin|rust|golang|html|css|sql|scala|perl)\b|c\+\+|c#/i

interface Section {
  id: SectionId | 'top'
  heading: string
  lines: string[]
}

function splitSections(text: string): Section[] {
  const sections: Section[] = [{ id: 'top', heading: '', lines: [] }]
  const all = text.split('\n')
  for (const [index, line] of all.entries()) {
    const current = sections[sections.length - 1]
    if (!isBullet(line)) {
      // "Languages" inside a skills list can mean Python, not Spanish.
      const following = all.slice(index + 1, index + 5).join(' ')
      const code = current.id === 'skills' && /^\W*languages\W*$/i.test(line) && codeLanguages.test(following)
      const found = code ? undefined : headingOf(line)
      // "Tools" inside a skills list is one of its groups.
      const id = found === 'skills' && current.id === 'skills' && current.lines.some((l) => l.trim()) ? undefined : found
      if (id) {
        sections.push({ id, heading: titleCase(trimEdges(line)), lines: [] })
        continue
      }
      // "Skills: Excel, Word" on one line. Inside a skills section such labels are groups of skills.
      const inline = line.match(/^([^:]{4,40}):\s+(\S.*)$/)
      const inlineId = inline && current.id !== 'skills' ? headingOf(inline[1]) : undefined
      if (inline && inlineId && (inlineId !== 'other' || current.id !== 'top') && inlineId !== 'work') {
        sections.push({ id: inlineId, heading: titleCase(trimEdges(inline[1])), lines: [inline[2]] })
        continue
      }
    }
    current.lines.push(line)
  }
  return sections
}

function titleCase(text: string) {
  const spaced = /^(?:\p{L}\s)+\p{L}$/u.test(text) ? text.replace(/\s/g, '') : text
  return spaced === spaced.toUpperCase() ? spaced.toLowerCase().replace(/(^|\s)\p{L}/gu, (c) => c.toUpperCase()) : spaced
}

/** Split a header line on the separators people use between title, company and place. */
const splitParts = (line: string) =>
  line
    .split(/\t+|\s{3,}|\s*[|•·‖]\s*|\s+\/\s+|\s+[–—-]+\s+|\s+@\s+|\s+at\s+(?=\p{Lu})/u)
    .map(trimEdges)
    .filter(Boolean)

/** Pull a trailing or standalone place out of some text. */
function takeLocation(text: string): { rest: string; location: string } {
  if (workMode.test(text)) return { rest: '', location: text }
  const parts = text.match(locationPattern)
  if (!parts || parts.index === undefined) return { rest: text, location: '' }
  // "Acme Widgets, Tulsa, OK": the city is only the piece after the last comma.
  const rest = trimEdges(text.slice(0, parts.index) + text.slice(parts.index + parts[0].length))
  return { rest, location: parts[0].trim() }
}

// "Built bridges" and "Managed staff" describe a job. They are never its title or employer.
const actionWord = /^(?!(?:registered|certified|licensed|limited|united|advanced|applied|associated|allied|integrated)\b)(?:\p{Lu}\p{Ll}+ed|built|led|ran|wrote|sold|made|drove|grew|won|took|held|taught|oversaw|kept|cut|set|began|brought|gave|met|spoke|spearheaded|responsible)\s+\S/iu
const departments = /^(?:the\s+)?(?:sales|marketing|operations|product|engineering|finance|accounting|human resources|hr|it|design|research|growth|strategy|customer|business|data|security|communications|content|brand|digital|global|north america|emea|apac|americas|legal|policy|people|talent|supply chain|logistics|quality|analytics|platform|infrastructure|r&d|programs?|projects?|partnerships|contract(?:or)?|freelance|part[- ]time|full[- ]time|temporary|seasonal|internship)\b/i

const looksLikeProse = (line: string) => (/[.!?;]$/.test(line) && !/\b(?:inc|co|corp|ltd|llc|st|jr|sr)\.$/i.test(line) && words(line).length > 3) || /^\p{Ll}/u.test(line) || line.length > 110

interface Header {
  title: string
  company: string
  location: string
}

function readHeader(lines: string[]): Header {
  const header: Header = { title: '', company: '', location: '' }
  const unknown: string[] = []

  for (const line of lines) {
    for (const part of splitParts(line)) {
      const { rest, location } = takeLocation(part)
      if (location && !header.location) header.location = location
      if (!rest) continue
      // "Marketing Manager, Acme Inc" holds both. "Director, Sales" is one title.
      const comma = rest.match(/^(.+?),\s+(.+)$/)
      // "Charge Nurse, ICU" under a hospital's name is a title and its unit, not a second employer.
      const named = unknown.some((p) => companyWords.test(p)) && !companyWords.test(rest)
      if (comma && !named && !header.title && !header.company && titleWords.test(comma[1]) !== titleWords.test(comma[2]) && !/^(?:inc|llc|ltd|corp|co)\b/i.test(comma[2])) {
        const [title, company] = titleWords.test(comma[1]) ? [comma[1], comma[2]] : [comma[2], comma[1]]
        if (companyWords.test(company) || titleWords.test(comma[2]) || !departments.test(company)) {
          header.title = title
          header.company = company
          continue
        }
      }
      unknown.push(rest)
    }
  }

  const take = (test: (part: string) => boolean) => {
    const index = unknown.findIndex(test)
    return index < 0 ? '' : unknown.splice(index, 1)[0]
  }
  const isTitle = (part: string) => titleWords.test(part) && words(part).length <= 10
  header.title ||= take((p) => isTitle(p) && !companyWords.test(p)) || (unknown.length > 1 ? take(isTitle) : '')
  header.company ||= take((p) => companyWords.test(p)) || (header.title ? take(() => true) : '')
  header.title ||= take(() => true)
  header.company ||= take(() => true)
  return header
}

function readRange(line: string) {
  const match = line.match(rangePattern)
  if (!match || match.index === undefined) return undefined
  const tidy = (d: string) => (new RegExp(`^${now}$`, 'i').test(d) ? 'Present' : d.replace(/\s+/g, ' ').replace(/\s*\/\s*/g, '/').trim())
  const after = line.slice(match.index + match[0].length)
  // "2011 to present. Alongside client work." is a date line with a note after it.
  const note = match.index === 0 && /^\.\s+\S/.test(after) ? after.slice(1).trim() : ''
  return {
    start: tidy(match[1]),
    end: tidy(match[2]),
    note,
    rest: note ? '' : trimEdges(`${line.slice(0, match.index)}\t${after}`),
  }
}

/** Join wrapped lines back onto the bullet or sentence they belong to. */
function joinBody(lines: string[]): string {
  const out: string[] = []
  let gap = true
  for (const line of lines) {
    if (!line.trim()) {
      gap = true
      continue
    }
    const text = stripBullet(line)
    if (!text) {
      // A bullet symbol alone on its line: the words are on the next one.
      gap = true
      continue
    }
    const previous = out[out.length - 1]
    if (isBullet(line)) out.push(`• ${text}`)
    else if (previous && !gap && (/^\p{Ll}/u.test(text) || (previous.startsWith('• ') && !/[.!?]$/.test(previous)) || previous.length > 70)) out[out.length - 1] = `${previous} ${text}`
    else out.push(text)
    gap = false
  }
  return out.join('\n')
}

function readJobs(lines: string[]): Job[] {
  const anchors: { at: number; from: number; to: number; range: NonNullable<ReturnType<typeof readRange>> }[] = []
  let used = 0 // First line not already claimed by an earlier entry's header.

  const isHeaderLine = (index: number) => {
    const line = lines[index]
    return index >= used && !!line?.trim() && !isBullet(line) && !looksLikeProse(line.trim()) && !actionWord.test(line.trim()) && !readRange(line)
  }

  lines.forEach((line, at) => {
    const range = readRange(line)
    // Dates inside a bullet or sentence are not a new job.
    if (!range || isBullet(line) || words(range.rest).length > 16) return
    // "…issues from 2020 to 2022, guiding" and "(February to March 2026)." are the middle of a sentence.
    if (/^\p{Ll}/u.test(range.rest) || (!range.note && /\.\)?$/.test(line.trim()) && !new RegExp(`(?:${months})\\.$`, 'i').test(line.trim()))) return

    let from = at
    let to = at
    const parts = splitParts(range.rest).map((p) => takeLocation(p).rest).filter(Boolean)
    const own = readHeader([range.rest])
    const full = parts.length >= 2 || (own.title && own.company)
    const spacedAbove = at === used || !lines[at - 1]?.trim()

    const above = lines[at - 1]?.trim() ?? ''
    // A header, an empty line, then the dates alone, as Markdown resumes do.
    if (!parts.length && at > used && !above && !isHeaderLine(at + 1) && isHeaderLine(at - 2)) from = at - 2
    if (full && parts.length < 2 && !companyWords.test(own.company) && isHeaderLine(at - 1) && companyWords.test(takeLocation(above).rest)) {
      from = at - 1
    } else if (!full && from === at) {
      const below = isHeaderLine(at + 1)
      // A line above that runs on from a bullet is the end of that bullet, unless a gap separates them.
      let run = at - 1
      while (isHeaderLine(run)) run--
      const aboveStartsFresh = run < used || !lines[run]?.trim()
      const belowThenBullet = below && (isBullet(lines[at + 2] ?? '') || !lines[at + 2]?.trim())
      const useAbove = !spacedAbove && isHeaderLine(at - 1) && (aboveStartsFresh || !(belowThenBullet && parts.length))

      if (useAbove) {
        from = at - 1
        if (!parts.length && isHeaderLine(at - 2)) from = at - 2
      }
      const sofar = readHeader(lines.slice(from, at).concat(range.rest))
      if (below && !(sofar.title && sofar.company) && lines[at + 1].trim().length < 90) {
        to = at + 1
        if (!parts.length && from === at && isHeaderLine(at + 2) && lines[at + 2].trim().length < 90) to = at + 2
      }
    }
    // A place on its own line under the dates belongs to the header.
    if (to === at && lines[at + 1] && !isBullet(lines[at + 1])) {
      const { rest, location } = takeLocation(lines[at + 1].trim())
      if (location && !rest) to = at + 1
    }
    anchors.push({ at, from, to, range })
    used = to + 1
  })

  let company = ''
  let place = ''
  return anchors.map(({ at, from, to, range }, index) => {
    const headerLines = [...lines.slice(from, at), range.rest, ...lines.slice(at + 1, to + 1)]
    const header = readHeader(headerLines)
    const next = anchors[index + 1]?.from ?? lines.length
    // Several roles listed under one employer.
    if (header.company) {
      company = header.company
      place = header.location
    } else if (header.title) {
      header.company = company
      header.location ||= place
    }
    return { ...header, start: range.start, end: range.end, description: joinBody([...(range.note ? [range.note, ''] : []), ...lines.slice(to + 1, next)]) }
  }).filter((job) => job.title || job.company)
}

function readSchools(lines: string[]): School[] {
  const schools: School[] = []
  let current: School | undefined
  // Trade schools often name a program and no degree.
  const programs = new Map<School, string>()
  const start = () => {
    current = { school: '', degree: '', field: '', location: '', start: '', end: '', gpa: '' }
    schools.push(current)
    return current
  }

  for (const raw of lines) {
    let line = stripBullet(raw)
    if (!line) continue
    const gpa = line.match(/\bGPA\b\s*[:of-]*\s*(\d(?:\.\d{1,2})?(?:\s*\/\s*\d(?:\.\d{1,2})?)?)/i) ?? line.match(/(\d\.\d{1,2}(?:\s*\/\s*\d(?:\.\d{1,2})?)?)\s*GPA\b/i)
    if (gpa) line = line.replace(gpa[0], '\t')
    const range = readRange(line)
    const single = range ? undefined : line.match(singleDate)
    if (range) line = range.rest
    else if (single) line = line.replace(single[0], '\t')

    const pieces = splitParts(line).flatMap((part) => {
      const { rest, location } = takeLocation(part)
      // "BS in Biology, Ohio State University" holds both.
      const split = rest.match(/^(.*?),\s+(.*)$/)
      const both = split && schoolWords.test(rest) && degreeWords.test(rest) && schoolWords.test(split[1]) !== schoolWords.test(split[2])
      return (both ? [split[1], split[2]] : [rest]).map((text, i) => ({ text, location: i ? '' : location }))
    })

    let matched = false
    for (const { text, location } of pieces) {
      const isSchool = schoolWords.test(text) && !/^high school diploma/i.test(text) && words(text).length <= 12
      const isDegree = !isSchool && degreeWords.test(text) && words(text).length <= 16
      if (isSchool) {
        if (!current || current.school) start()
        current!.school = text
        matched = true
      } else if (isDegree) {
        if (!current || (current.degree && current.school)) start()
        current!.degree = current!.degree ? `${current!.degree}, ${text}` : text
        matched = true
      }
      if (location && current && !current.location) current.location = location
    }
    if (!current) continue
    const loose = pieces.map((p) => p.text).filter(Boolean).join(', ')
    if (!matched && loose && current.school && !current.degree && !current.end && words(loose).length <= 8 && !looksLikeProse(loose)) {
      programs.set(current, [programs.get(current), loose].filter(Boolean).join(' '))
    }
    if (gpa && !current.gpa) current.gpa = gpa[1].replace(/\s/g, '')
    if (range && !current.end) {
      current.start = range.start
      current.end = range.end
    } else if (single && !current.end && (matched || pieces.every((p) => !p.text))) current.end = single[1]
  }
  for (const school of schools) {
    if (!school.degree) {
      school.field = programs.get(school) ?? ''
      continue
    }
    school.field = school.degree.match(/\s(?:in|of(?=\s+(?!science|arts|fine arts|business admin|engineering\b|education\b|laws\b|philosophy\b|applied)))\s+(.+)$/i)?.[1] ?? school.degree.match(/,\s*([^,]+)$/)?.[1]
      ?? school.degree.match(/^(?:b\.?sc?|b\.?a|m\.?sc?|m\.?a|b\.?eng|m\.?eng|ph\.?d)\.?\s+(?!in\b|of\b|\()(.+)$/i)?.[1] ?? ''
  }
  return schools.filter((s) => s.school || s.degree)
}

/** Lines under "Education & Certifications" that name no school or degree. */
const readCertificates = (lines: string[]) =>
  joinBody(lines.filter((line) => {
    const text = stripBullet(line)
    return !text || (!schoolWords.test(text) && !degreeWords.test(text) && !readRange(text) && !/^\(?\s*(?:[a-z]+\s+)?\d{4}\)?$|\bGPA\b/i.test(text))
  }))

function readSkills(lines: string[]): string[] {
  const seen = new Set<string>()
  // Skills set in several titled groups: the first line of each group is its title.
  const blocks = lines.join('\n').split(/\n\s*\n/).map((b) => b.split('\n').filter((l) => l.trim())).filter((b) => b.length)
  const titled = blocks.length > 2 && blocks.every((b) => b.length > 1 && !isBullet(b[0]) && !/[,;:|•·\t]/.test(b[0]))
  const kept = titled ? blocks.flatMap((b) => b.slice(1)) : lines.filter((l) => headingOf(l) !== 'skills')
  return joinBody(kept.map((l) => l.replace(/\t+|\s{3,}/g, ', ')))
    .split('\n')
    .flatMap((line) => stripBullet(line).replace(/^[^:,]{2,40}:\s*/, '').split(/\s*[,;|•·]\s*(?![^(]*\))/))
    .map((skill) => trimEdges(skill).replace(/^and\s+/i, '').replace(/\.$/, ''))
    .filter((skill) => {
      const key = skill.toLowerCase()
      if (!skill || skill.length > 60 || seen.has(key)) return false
      seen.add(key)
      return true
    })
}

function readLinks(text: string): string[] {
  const seen = new Set<string>()
  const withoutEmails = text.replace(new RegExp(emailPattern.source, 'giu'), ' ')
  return [...withoutEmails.matchAll(linkPattern)]
    .map((m) => m[0].replace(/[.,:;]+$/, ''))
    .map((link) => (/^https?:/i.test(link) ? link : `https://${link}`))
    .filter((link) => {
      const key = link.toLowerCase().replace(/^https?:\/\/(?:www\.)?|\/$/g, '')
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
}

function readTop(lines: string[], email: string) {
  const mailbox = email.split('@')[0].toLowerCase()
  // Cook, Baker and Chef are surnames too. The email address settles it.
  const inEmail = (name: string) => words(name).some((w) => w.length > 2 && mailbox.includes(w.toLowerCase()))
  let name = ''
  let headline = ''
  const prose: string[] = []

  for (const line of lines) {
    if (!line.trim()) continue
    const bare = line
      .replace(new RegExp(emailPattern.source, 'giu'), '\t')
      .replace(linkPattern, '\t')
      .replace(new RegExp(phonePattern.source, 'gi'), '\t')
      // "Website:" with its link gone, and "GitHub: name", say nothing about the person's job.
      .replace(/(^|[\t|•·])\s*\p{L}[\p{L} -]{1,14}:\s*(?:\S+\s*)?(?=[\t|•·]|$)/gu, '$1\t')
    const parts = splitParts(bare)
      .map((p) => p.replace(/^(?:e-?mail|phone|mobile|cell|tel|address|linkedin|github|website|portfolio|location)\s*:?\s*$/i, ''))
      .map((p) => takeLocation(p.replace(/^(?:address|location)\s*:\s*/i, '')).rest)
      .filter(Boolean)
    for (const part of parts) {
      const plain = part.replace(/,?\s+(?:ph\.?d|mba|pmp|cpa|rn|bsn|msn|md|esq|jr|sr|i{2,3}|cissp|shrm-cp|pe)\.?(?=,|\s|$)/gi, '').trim()
      if (!name && /^[\p{L}.'’" ()-]+$/u.test(plain) && words(plain).length >= 2 && words(plain).length <= 5 && !/^(?:resume|curriculum vitae|cv)$/i.test(plain) && (!titleWords.test(plain) || inEmail(plain)) && !/^\p{Ll}/u.test(plain)) {
        name = plain === plain.toUpperCase() ? titleCaseName(plain) : plain
      } else if (prose.length) prose.push(part) // The rest of an introduction that wraps.
      else if (name && !headline && words(part).length <= 12 && !/[.!?]$/.test(part) && !looksLikeProse(part) && !/^\d|\d{3}/.test(part)) headline = part
      else if (words(part).length > 8) prose.push(part)
    }
  }
  return { name, headline, prose: prose.join(' ') }
}

const titleCaseName = (name: string) => name.toLowerCase().replace(/(^|[\s'’-])\p{L}/gu, (c) => c.toUpperCase())

export function parseResume(input: string): Resume {
  const text = cleanText(input)
  const sections = splitSections(text)
  const linesOf = (id: Section['id']) => sections.filter((s) => s.id === id).flatMap((s) => [...s.lines, ''])
  const isContact = (s: Section) => /contact|details|information|^links$/i.test(s.heading)
  const contactLines = sections.filter((s) => s.id === 'other' && isContact(s)).flatMap((s) => s.lines)
  const topLines = linesOf('top')
  const contactText = [...topLines, ...contactLines].join('\n')

  const email = contactText.match(emailPattern)?.[0] ?? text.match(emailPattern)?.[0] ?? ''
  const top = readTop(topLines, email)
  const withoutLinks = contactText.replace(linkPattern, ' ')
  const phone = [...withoutLinks.matchAll(new RegExp(phonePattern.source, 'gi'))].map((m) => m[0].trim()).find(isPhone) ?? ''
  const location = splitContact(withoutLinks).map((p) => p.match(locationPattern)?.[0]).find(Boolean) ?? ''
  // Links in the header are the person's. Links further down are often employers or projects.
  const links = readLinks(contactText)
  for (const link of readLinks(text)) {
    if (/linkedin\.com\/in\/|github\.com\/[\w-]+\/?$/i.test(link) && !links.includes(link)) links.push(link)
  }

  return {
    name: top.name,
    headline: top.headline,
    email,
    phone,
    location,
    links,
    summary: joinBody(linesOf('summary')).replace(/\n(?!• )/g, ' ') || top.prose,
    jobs: readJobs(linesOf('work')),
    schools: readSchools(linesOf('education')),
    skills: readSkills(linesOf('skills')),
    other: sections
      .filter((s) => (s.id === 'other' && !isContact(s)) || (s.id === 'education' && /certif|licen|credential/i.test(s.heading)))
      .map((s) => (s.id === 'education' ? { heading: 'Certifications', text: readCertificates(s.lines) } : { heading: s.heading, text: joinBody(s.lines) }))
      .filter((s) => s.text),
  }
}

/** Enough digits for a phone number, and not a date, a ZIP or a year range. */
const isPhone = (text: string) => {
  const digits = text.replace(/(?:x|ext).*$/i, '').replace(/\D/g, '').length
  return digits >= 10 && digits <= 15
}

const splitContact = (text: string) => text.split(/\n|\t|\s*[|•·]\s*|\s{3,}/)
