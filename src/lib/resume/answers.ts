import type { Resume } from './parse'

export type GroupId = 'contact' | 'work' | 'education' | 'skills' | 'saved'

export interface Answer {
  id: string
  group: GroupId
  /** The job, school or other heading this answer sits under. */
  under?: string
  label: string
  value: string
}

export const groups: { id: GroupId; label: string }[] = [
  { id: 'contact', label: 'Contact' },
  // Most forms ask questions like these and never ask for work history, so they come early.
  { id: 'saved', label: 'My answers' },
  { id: 'work', label: 'Work' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills and more' },
]

/** Questions application forms repeat that a resume cannot answer. */
export const commonQuestions = [
  'Are you authorized to work in this country?',
  'Will you need visa sponsorship?',
  'How did you hear about this job?',
  'Why do you want to work here?',
  'What are your salary expectations?',
  'When can you start?',
  'Have you worked here before?',
  'Are you willing to relocate?',
  'Cover letter',
  'Preferred name',
  'Pronouns',
]

/** "Mary Ann van der Berg" → first "Mary Ann"? We can't know. First word is first, the rest is last. */
function splitName(name: string) {
  const parts = name.replace(/["“(][^"”)]*["”)]/g, ' ').split(/\s+/).filter(Boolean)
  if (parts.length < 2) return { first: name, last: '' }
  // Drop a middle initial: "Jane Q. Doe".
  const last = parts.slice(1).filter((p, i, all) => !(i < all.length - 1 && /^\p{L}\.?$/u.test(p)))
  return { first: parts[0], last: last.join(' ') }
}

function linkLabel(link: string) {
  if (/linkedin\.com/i.test(link)) return 'LinkedIn'
  if (/github\.com/i.test(link)) return 'GitHub'
  if (/(?:twitter|\/\/x)\.com/i.test(link)) return 'X'
  if (/(?:dribbble|behance)\./i.test(link)) return 'Portfolio'
  return 'Website'
}

export function toAnswers(resume: Resume): Answer[] {
  const answers: Answer[] = []
  const add = (id: string, group: GroupId, label: string, value: string, under?: string) => {
    if (value.trim()) answers.push({ id, group, label, value: value.trim(), under })
  }

  const { first, last } = splitName(resume.name)
  add('first-name', 'contact', 'First name', first)
  add('last-name', 'contact', 'Last name', last)
  add('full-name', 'contact', 'Full name', resume.name)
  add('email', 'contact', 'Email', resume.email)
  add('phone', 'contact', 'Phone', resume.phone)
  add('location', 'contact', 'Location', resume.location)
  // Forms often split the address. "Tulsa, OK 74103" is city, state and postal code.
  const place = resume.location.match(/^([^,]+),\s*([^,\d]+?)(?:\s+(\d{5}(?:-\d{4})?))?(?:,.*)?$/)
  if (place) {
    add('city', 'contact', 'City', place[1])
    add('state', 'contact', 'State or country', place[2])
    add('postal-code', 'contact', 'Postal code', place[3] ?? '')
  }
  resume.links.forEach((link, i) => add(`link-${i + 1}`, 'contact', linkLabel(link), link))
  add('current-title', 'contact', 'Current or latest title', resume.jobs[0]?.title || resume.headline)
  add('current-company', 'contact', 'Current or latest company', resume.jobs[0]?.company ?? '')
  add('summary', 'contact', 'Summary', resume.summary)

  resume.jobs.forEach((job, i) => {
    const under = [job.title, job.company].filter(Boolean).join(', ')
    const id = `work-${i + 1}`
    add(`${id}-title`, 'work', 'Job title', job.title, under)
    add(`${id}-company`, 'work', 'Company', job.company, under)
    add(`${id}-location`, 'work', 'Location', job.location, under)
    add(`${id}-start`, 'work', 'Start date', job.start, under)
    add(`${id}-end`, 'work', 'End date', job.end, under)
    add(`${id}-description`, 'work', 'Description', job.description, under)
  })

  resume.schools.forEach((school, i) => {
    const under = school.school || school.degree
    const id = `school-${i + 1}`
    add(`${id}-name`, 'education', 'School', school.school, under)
    add(`${id}-degree`, 'education', 'Degree', school.degree, under)
    add(`${id}-field`, 'education', 'Field of study', school.field, under)
    add(`${id}-location`, 'education', 'Location', school.location, under)
    add(`${id}-start`, 'education', 'Start date', school.start, under)
    add(`${id}-end`, 'education', 'End or graduation date', school.end, under)
    add(`${id}-gpa`, 'education', 'GPA', school.gpa, under)
  })

  add('skills', 'skills', 'Skills', resume.skills.join(', '))
  resume.other.forEach((section, i) => add(`other-${i + 1}`, 'skills', section.heading, section.text))
  return answers
}
