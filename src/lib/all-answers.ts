import { type Answer, groups, toAnswers } from './resume/answers'
import { parseResume } from './resume/parse'
import type { AnswerData } from './store'

/** Answers read from the resume, with the person's changes, plus the ones they wrote. */
export function allAnswers(parsed: Answer[], data: AnswerData): Answer[] {
  return [
    ...parsed.map((a) => ({ ...a, value: data.edits[a.id] ?? a.value })),
    ...data.saved.map((a) => ({ ...a, group: 'saved' as const })),
  ]
}

export const answersFromResume = (text: string) => (text ? toAnswers(parseResume(text)) : [])

export const matches = (answer: Answer, find: string) =>
  !find || `${answer.label} ${answer.under ?? ''} ${answer.value}`.toLowerCase().includes(find)

/** Group answers by section, then by the job or school they belong to. */
export function arrange(answers: Answer[]) {
  return groups
    .map((group) => {
      const blocks: { under?: string; key: string; answers: Answer[] }[] = []
      for (const answer of answers.filter((a) => a.group === group.id)) {
        // "work-2-title" and "work-2-start" belong to the same job.
        const key = answer.under ? answer.id.replace(/-[a-z]+$/, '') : group.id
        const block = blocks.find((b) => b.key === key)
        if (block) block.answers.push(answer)
        else blocks.push({ under: answer.under, key, answers: [answer] })
      }
      return { ...group, blocks }
    })
    .filter((group) => group.blocks.length)
}
