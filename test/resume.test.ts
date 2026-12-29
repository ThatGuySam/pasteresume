import { expect, test } from 'vitest'
import { toAnswers } from '../src/lib/resume/answers'
import { layoutText, type PdfItem } from '../src/lib/resume/extract'
import { parseResume } from '../src/lib/resume/parse'

const classic = `JORDAN Q. RIVERA, PMP
Senior Product Manager
Tulsa, OK 74103 | (918) 555-0142 | jordan.rivera@example.com | linkedin.com/in/jordanrivera | jordanrivera.dev

PROFESSIONAL SUMMARY
Product manager with 9 years of experience shipping tools for
small businesses.

WORK EXPERIENCE
Senior Product Manager, Acme Software Inc.\tTulsa, OK
March 2021 – Present
• Led a team of 8 to launch a billing product used by 4,000 shops, raising
revenue 30%
• Ran weekly interviews from Jan 2022 - Mar 2022 with customers

Product Manager | Bluebird Health | Remote
06/2017 - 02/2021
• Cut onboarding time in half
• Wrote the roadmap

EDUCATION
University of Tulsa, Tulsa, OK
Bachelor of Science in Business Administration, May 2015
GPA: 3.8/4.0

SKILLS
Product: Roadmapping, SQL, Figma
Tools: Jira, Excel (Pivot Tables, Macros)

CERTIFICATIONS
Project Management Professional (PMP), 2019
`

test('reads a classic resume', () => {
  const r = parseResume(classic)
  expect(r).toMatchObject({
    name: 'Jordan Q. Rivera',
    headline: 'Senior Product Manager',
    email: 'jordan.rivera@example.com',
    phone: '(918) 555-0142',
    location: 'Tulsa, OK 74103',
    links: ['https://linkedin.com/in/jordanrivera', 'https://jordanrivera.dev'],
    summary: 'Product manager with 9 years of experience shipping tools for small businesses.',
  })
  expect(r.jobs).toHaveLength(2)
  expect(r.jobs[0]).toMatchObject({ title: 'Senior Product Manager', company: 'Acme Software Inc.', location: 'Tulsa, OK', start: 'March 2021', end: 'Present' })
  expect(r.jobs[0].description).toBe('• Led a team of 8 to launch a billing product used by 4,000 shops, raising revenue 30%\n• Ran weekly interviews from Jan 2022 - Mar 2022 with customers')
  expect(r.jobs[1]).toMatchObject({ title: 'Product Manager', company: 'Bluebird Health', location: 'Remote', start: '06/2017', end: '02/2021' })
  expect(r.schools).toEqual([{ school: 'University of Tulsa', degree: 'Bachelor of Science in Business Administration', field: 'Business Administration', location: 'Tulsa, OK', start: '', end: 'May 2015', gpa: '3.8/4.0' }])
  expect(r.skills).toEqual(['Roadmapping', 'SQL', 'Figma', 'Jira', 'Excel (Pivot Tables, Macros)'])
  expect(r.other).toEqual([{ heading: 'Certifications', text: 'Project Management Professional (PMP), 2019' }])
})

test('reads company first, dates on the right, several roles, no blank lines', () => {
  const r = parseResume(`Priya Natarajan
priya@example.org • +1 405-555-0199 • Oklahoma City, Oklahoma
Experience
Northwind Traders\tOklahoma City, OK
Operations Manager\tJan 2020 – Present
• Manage 12 staff across two warehouses and
keep shipping on schedule
Shift Supervisor\tMay 2018 – Dec 2019
• Trained new hires
Contoso Cafe\tNorman, OK
Barista\tSummer 2016 – Spring 2018
• Served 200 guests a day
Education
B.A. in Economics, University of Oklahoma\t2014 – 2018
Norman North High School, Norman, OK\t2014`)
  expect(r.name).toBe('Priya Natarajan')
  expect(r.location).toBe('Oklahoma City, Oklahoma')
  expect(r.jobs.map((j) => [j.title, j.company, j.start, j.end])).toEqual([
    ['Operations Manager', 'Northwind Traders', 'Jan 2020', 'Present'],
    ['Shift Supervisor', 'Northwind Traders', 'May 2018', 'Dec 2019'],
    ['Barista', 'Contoso Cafe', 'Summer 2016', 'Spring 2018'],
  ])
  expect(r.jobs[0].description).toBe('• Manage 12 staff across two warehouses and keep shipping on schedule')
  expect(r.schools.map((s) => [s.school, s.degree, s.end])).toEqual([
    ['University of Oklahoma', 'B.A. in Economics', '2018'],
    ['Norman North High School', '', '2014'],
  ])
})

test('reads dates above the title, as LinkedIn style exports do', () => {
  const r = parseResume(`Sam Example
E X P E R I E N C E
2019 - 2023
Registered Nurse
Mercy Hospital, Tulsa, OK
Cared for patients on a 30 bed unit.

2015 - 2019
Nursing Assistant
Saint Mary Clinic
Took vitals.`)
  expect(r.jobs.map((j) => [j.title, j.company, j.location, j.start, j.description])).toEqual([
    ['Registered Nurse', 'Mercy Hospital', 'Tulsa, OK', '2019', 'Cared for patients on a 30 bed unit.'],
    ['Nursing Assistant', 'Saint Mary Clinic', '', '2015', 'Took vitals.'],
  ])
})

test('never invents answers from text that is not a resume', () => {
  expect(toAnswers(parseResume(''))).toEqual([])
  expect(toAnswers(parseResume('hello there'))).toEqual([])
  const r = parseResume('Order 20231105 shipped 2023-11-05')
  expect([r.phone, r.email, r.name]).toEqual(['', '', ''])
})

test('handles long hostile input quickly', () => {
  const started = performance.now()
  parseResume('a.'.repeat(20_000))
  parseResume('Aa '.repeat(20_000))
  parseResume('1 '.repeat(20_000))
  parseResume(`${classic}\n`.repeat(60))
  expect(performance.now() - started).toBeLessThan(2000)
})

test('turns a resume into labelled answers with steady ids', () => {
  const answers = toAnswers(parseResume(classic))
  const value = (id: string) => answers.find((a) => a.id === id)?.value
  expect([value('first-name'), value('last-name')]).toEqual(['Jordan', 'Rivera'])
  expect([value('city'), value('state'), value('postal-code')]).toEqual(['Tulsa', 'OK', '74103'])
  expect(value('current-company')).toBe('Acme Software Inc.')
  expect(value('work-2-title')).toBe('Product Manager')
  expect(new Set(answers.map((a) => a.id)).size).toBe(answers.length)
  expect(answers.find((a) => a.id === 'link-1')?.label).toBe('LinkedIn')
})

const item = (text: string, x: number, y: number, size = 10): PdfItem => ({ text, x, y, size, width: text.length * size * 0.5 })

test('reads a two-column PDF one column at a time', () => {
  const left = ['Contact', 'jo@example.com', '918-555-0100', 'Skills', 'Excel', 'Welding', 'Spanish']
  const right = ['Experience', 'Lead Welder, Steel Co', 'Jan 2020 - Present', 'Built bridges for the state', 'Welder, Iron Works', 'May 2016 - Dec 2019', 'Repaired heavy equipment']
  const items = [item('Jo Smith', 50, 740, 24), ...left.map((t, i) => item(t, 50, 690 - i * 14)), ...right.map((t, i) => item(t, 220, 690 - i * 14))]
  const text = layoutText(items)
  expect(text.indexOf('Spanish')).toBeLessThan(text.indexOf('Experience'))
  const r = parseResume(text)
  expect(r).toMatchObject({ name: 'Jo Smith', skills: ['Excel', 'Welding', 'Spanish'] })
  expect(r.jobs.map((j) => j.company)).toEqual(['Steel Co', 'Iron Works'])
})

test('keeps right-aligned dates on their own line', () => {
  const items = Array.from({ length: 8 }, (_, i) => [item(`Job title number ${i}`, 50, 700 - i * 14), item(`${2010 + i} - ${2011 + i}`, 480, 700 - i * 14)]).flat()
  expect(layoutText(items).split('\n').filter(Boolean)[0]).toBe('Job title number 0\t2010 - 2011')
})

test('reads a LinkedIn PDF export', () => {
  const r = parseResume(`Contact
www.linkedin.com/in/alexexample
(LinkedIn)
Top Skills
Forklift Safety
Inventory
Alex Example
Warehouse Lead at Contoso
Tulsa, Oklahoma, United States
Summary
I keep warehouses moving.
Experience
Contoso
Warehouse Lead
January 2020 - Present (5 years 2 months)
Tulsa, Oklahoma, United States
Run the night shift.
Page 1 of 2
Fabrikam
4 years 1 month
Forklift Operator
June 2016 - December 2019 (3 years 7 months)
Education
Tulsa Community College
Associate's degree, Business · (2014 - 2016)`)
  expect(r.links).toEqual(['https://www.linkedin.com/in/alexexample'])
  expect(r.jobs.map((j) => [j.title, j.company, j.location, j.start, j.end, j.description])).toEqual([
    ['Warehouse Lead', 'Contoso', 'Tulsa, Oklahoma, United States', 'January 2020', 'Present', 'Run the night shift.'],
    ['Forklift Operator', 'Fabrikam', '', 'June 2016', 'December 2019', ''],
  ])
  expect(r.schools[0]).toMatchObject({ school: 'Tulsa Community College', degree: "Associate's degree, Business", field: 'Business', end: '2016' })
})

test('tells a surname from a job title', () => {
  expect(parseResume('Casey Cook\ncasey@example.com').name).toBe('Casey Cook')
  expect(parseResume('Marketing Manager\nRobin Diaz\nrdiaz@example.com').name).toBe('Robin Diaz')
  expect(parseResume('Line Cook\nsam@example.com').name).toBe('')
})

const jobsOf = (text: string) => parseResume(text).jobs.map((j) => [j.title, j.company, j.start, j.end])

test('reads a nurse with several units at one hospital', () => {
  const text = `ANA MARÍA LÓPEZ
Dallas, TX 75201 · 214.555.0188 · ana.lopez@example.com · www.linkedin.com/in/example-ana

Results-driven registered nurse with 10+ years in acute care and a record of improving patient flow across busy hospital units.

Professional Experience

BAYLOR GENERAL HOSPITAL — Dallas, TX
Charge Nurse, ICU (08/2019 – Present)
- Supervise 14 nurses per shift
- Reduced falls 22% by changing the
  handoff checklist
Staff Nurse (06/2014 – 08/2019)
- Provided care for 6 patients per shift

Education & Certifications
BSN, Texas Woman's University, 2014
RN License, State of Texas
BLS, ACLS

Languages: English, Spanish`
  const r = parseResume(text)
  expect(jobsOf(text)).toEqual([
    ['Charge Nurse, ICU', 'BAYLOR GENERAL HOSPITAL', '08/2019', 'Present'],
    ['Staff Nurse', 'BAYLOR GENERAL HOSPITAL', '06/2014', '08/2019'],
  ])
  expect(r.schools).toMatchObject([{ school: "Texas Woman's University", degree: 'BSN', end: '2014' }])
  expect(r.other).toContainEqual({ heading: 'Certifications', text: 'RN License, State of Texas\nBLS, ACLS' })
})

test('reads a UK engineer with one-line job headers', () => {
  const text = `Tom Baker
Software Engineer
London, UK
+44 20 7946 0958
tom@example.co.uk
github.com/example-tom

Technical Skills
Languages: TypeScript, Go, Python
Databases: PostgreSQL, Redis

Employment History

Globex | Senior Software Engineer | London, UK | Apr 2021 - Now
Built the payments API, which now handles two million requests a day.
Tech: Go, Kafka

Initech | Software Engineer | Jan 2018 - Mar 2021
Moved the monolith to services.

Projects
Tidy (tidy.example.dev) - a CLI for cleaning logs

Education
2014 - 2017  BSc Computer Science, University of Leeds
First Class Honours`
  const r = parseResume(text)
  expect(r).toMatchObject({ name: 'Tom Baker', headline: 'Software Engineer', phone: '+44 20 7946 0958', location: 'London, UK' })
  expect(jobsOf(text)).toEqual([
    ['Senior Software Engineer', 'Globex', 'Apr 2021', 'Present'],
    ['Software Engineer', 'Initech', 'Jan 2018', 'Mar 2021'],
  ])
  expect(r.schools).toMatchObject([{ school: 'University of Leeds', field: 'Computer Science', start: '2014', end: '2017' }])
})

test('reads a first resume with company names first', () => {
  const text = `Resume
Kim Lee
Phone: (539) 555-0123
Email: kimlee@example.com
Address: 12 Main St, Broken Arrow, OK 74012

OBJECTIVE
To get a job as a cashier.

WORK HISTORY
QuikTrip
Cashier
2021 to present
Handled cash and stocked shelves

Walmart
Stocker
2019 to 2021
Unloaded trucks

EDUCATION
Broken Arrow High School
Diploma, 2019

SKILLS
Cash handling
Customer service
Forklift

REFERENCES
Available on request`
  const r = parseResume(text)
  expect(r).toMatchObject({ name: 'Kim Lee', headline: '', phone: '(539) 555-0123', location: 'Broken Arrow, OK 74012' })
  expect(jobsOf(text)).toEqual([
    ['Cashier', 'QuikTrip', '2021', 'Present'],
    ['Stocker', 'Walmart', '2019', '2021'],
  ])
})

test('reads "Title / Company / Place / Dates" headers beside a sidebar', () => {
  const text = `Email: robin@example.com\tGitHub: robin-example
Robin Diaz
Website: robin.example.com\tSkills: skills.example.com

Engineer who builds tools for small teams, and who has run a small paid product alone since 2020. I also teach
evening classes.

Skills

Frontend
TypeScript\tVue
HTML

Languages
Python\tSQL
Go

Tools
Docker
Linux

Education
Green Country Technology Center
Web Design
2009–2012

Community
Board member

Experience
Consulting Engineer / Robin Diaz Consulting / Remote / 2011–Present
Independent product and client work:
- Closed 90 issues from
2020 to 2022, guiding contributors
- Taught a cohort (October–December 2025).
Head of Engineering / Sample House / Tulsa, OK / 2022–2026
Built the platform.`
  const r = parseResume(text)
  expect(jobsOf(text)).toEqual([
    ['Consulting Engineer', 'Robin Diaz Consulting', '2011', 'Present'],
    ['Head of Engineering', 'Sample House', '2022', '2026'],
  ])
  expect(r).toMatchObject({ name: 'Robin Diaz', headline: '', skills: ['TypeScript', 'Vue', 'HTML', 'Python', 'SQL', 'Go', 'Docker', 'Linux'] })
  expect(r.summary).toMatch(/evening classes\.$/)
  expect(r.schools).toMatchObject([{ school: 'Green Country Technology Center', field: 'Web Design', start: '2009', end: '2012' }])
})

test('reads a Markdown resume', () => {
  const text = `# Robin Diaz

Product Engineer | [robin@example.com](mailto:robin@example.com)

## Selected Experience

### Sample API | **Founder and Principal Engineer**

February 2020 to present

- Built the billing system.

### Robin Diaz Consulting | Consulting Engineer

January 2011 to present. Alongside product work.

Advised clients.`
  const r = parseResume(text)
  expect(r).toMatchObject({ name: 'Robin Diaz', headline: 'Product Engineer', email: 'robin@example.com' })
  expect(jobsOf(text)).toEqual([
    ['Founder and Principal Engineer', 'Sample API', 'February 2020', 'Present'],
    ['Consulting Engineer', 'Robin Diaz Consulting', 'January 2011', 'Present'],
  ])
  expect(r.jobs[1].description).toBe('Alongside product work.\nAdvised clients.')
})
