<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { type Answer, commonQuestions, type GroupId, groups, toAnswers } from '../lib/resume/answers'
import { FileProblem, readResumeFile } from '../lib/resume/extract'
import { parseResume } from '../lib/resume/parse'
import { sampleResume } from '../lib/resume/sample'
import { type AnswerData, cleanAnswers, emptyAnswers, loadAnswers, newId, saveAnswers } from '../lib/store'
import { onBackOrForward, type Patch, pushState, replaceState } from '../lib/url-state'

const loaded = ref(false)
const data = ref<AnswerData>(emptyAnswers())

// What you are looking at. The address bar is the source of truth for this.
const view = reactive({ group: '' as GroupId | '', find: '', edit: '', adding: false, resume: false })
let openedHere = false

// On a slow connection someone can paste before this code arrives. Keep what they pasted.
const typedEarly = import.meta.env.SSR ? '' : ((document.getElementById('resume-text') as HTMLTextAreaElement | null)?.value ?? '')
const draft = ref(typedEarly)
const problem = ref('')
const reading = ref(false)
const dragging = ref(false)
const copiedId = ref('')
const toast = ref<{ text: string; undo?: () => void }>()
const form = reactive({ label: '', value: '' })
const unsaved: Record<string, { label: string; value: string }> = {}
const picker = ref<HTMLInputElement>()
const labelInput = ref<HTMLInputElement>()

const parsed = computed(() => (data.value.resumeText ? toAnswers(parseResume(data.value.resumeText)) : []))
const answers = computed<Answer[]>(() => [
  ...parsed.value.map((a) => ({ ...a, value: data.value.edits[a.id] ?? a.value })),
  ...data.value.saved.map((a) => ({ ...a, group: 'saved' as const })),
])
const hasAnswers = computed(() => !!data.value.resumeText || data.value.saved.length > 0)
const showPaste = computed(() => !loaded.value || view.resume || !hasAnswers.value)
const unanswered = computed(() => {
  const have = new Set(data.value.saved.map((a) => a.label.toLowerCase()))
  return commonQuestions.filter((q) => !have.has(q.toLowerCase()))
})

const shown = computed(() => {
  const find = view.find.trim().toLowerCase()
  const visible = answers.value.filter((a) => (!view.group || a.group === view.group) && (!find || `${a.label} ${a.under ?? ''} ${a.value}`.toLowerCase().includes(find)))
  return groups
    .map((group) => {
      const blocks: { under?: string; key: string; answers: Answer[] }[] = []
      for (const answer of visible.filter((a) => a.group === group.id)) {
        // "work-2-title" and "work-2-start" belong to the same job.
        const key = answer.under ? answer.id.replace(/-[a-z]+$/, '') : group.id
        const block = blocks.find((b) => b.key === key)
        if (block) block.answers.push(answer)
        else blocks.push({ under: answer.under, key, answers: [answer] })
      }
      return { ...group, blocks }
    })
    .filter((group) => group.blocks.length)
})

function readView(params: URLSearchParams) {
  const group = params.get('group')
  keepDraft()
  view.group = groups.some((g) => g.id === group) ? (group as GroupId) : ''
  view.find = params.get('find') ?? ''
  view.edit = params.get('edit') ?? ''
  view.adding = params.get('add') === '1'
  view.resume = params.get('resume') === '1'
  if (view.resume) draft.value = data.value.resumeText
  if (view.edit && !answers.value.some((a) => a.id === view.edit)) {
    view.edit = ''
    replaceState({ edit: undefined })
  }
  fillForm()
}

const formKey = () => view.edit || (view.adding ? 'new' : '')

/** Leaving a half-written answer with Back keeps it for when you return. */
function keepDraft() {
  if (formKey()) unsaved[formKey()] = { ...form }
}

function fillForm() {
  if (!formKey()) return
  const answer = answers.value.find((a) => a.id === view.edit)
  Object.assign(form, unsaved[formKey()] ?? { label: answer?.label ?? '', value: answer?.value ?? '' })
}

function go(patch: Patch) {
  openedHere = true
  pushState(patch)
  readView(new URLSearchParams(location.search))
}

/** Close a form the way Back would, so Back never lands on a closed form. */
function close(patch: Patch) {
  if (openedHere) return history.back()
  replaceState(patch)
  readView(new URLSearchParams(location.search))
}

function save(next: AnswerData, message?: string, undoable = false) {
  const before = data.value
  data.value = next
  const kept = saveAnswers(next)
  if (!kept) say('This browser would not save your answers. They will be gone when you close this tab.')
  else if (message) say(message, undoable ? () => save(before, 'Undone') : undefined)
}

let toastTimer = 0
function say(text: string, undo?: () => void) {
  clearTimeout(toastTimer)
  toast.value = { text, undo }
  toastTimer = window.setTimeout(() => (toast.value = undefined), undo ? 10_000 : 4000)
}

function useResume(text: string) {
  problem.value = ''
  if (!text.trim()) {
    problem.value = 'Paste your resume first, or choose a file.'
    return
  }
  const found = toAnswers(parseResume(text))
  if (!found.length) {
    problem.value = 'No answers were found in that text. Check that the whole resume was pasted.'
    return
  }
  const same = text === data.value.resumeText
  const replacing = !!data.value.resumeText && !same
  save({ ...data.value, resumeText: text, edits: same ? data.value.edits : {} }, `Found ${found.length} answers. Tap one to copy it.`, replacing)
  navigator.storage?.persist?.().catch(() => {})
  if (view.resume) close({ resume: undefined })
  window.scrollTo({ top: 0 })
}

async function useFile(file?: File) {
  if (!file || reading.value) return
  problem.value = ''
  reading.value = true
  try {
    if (file.name.toLowerCase().endsWith('.json')) {
      const restored = cleanAnswers(JSON.parse(await file.text()))
      if (!restored) throw new FileProblem('That is not a Paste Resume backup.')
      save(restored, 'Backup restored', hasAnswers.value)
      if (view.resume) close({ resume: undefined })
      return
    }
    const text = await readResumeFile(file)
    draft.value = text
    useResume(text)
  } catch (error) {
    problem.value = error instanceof FileProblem ? error.message : 'That file could not be read. Try pasting the text.'
    if (!showPaste.value) say(problem.value)
  } finally {
    reading.value = false
    if (picker.value) picker.value.value = ''
  }
}

function drop(event: DragEvent) {
  dragging.value = false
  useFile(event.dataTransfer?.files[0])
}

async function copy(answer: Answer) {
  try {
    await navigator.clipboard.writeText(answer.value)
    copiedId.value = answer.id
    say(`Copied ${answer.label}`)
  } catch {
    copiedId.value = ''
    say('This browser blocked copying. Choose Edit, then select the text.')
  }
}

function startAdding(label = '') {
  if (label) unsaved.new = { label, value: '' }
  go({ add: '1', edit: undefined })
  nextTick(() => {
    const target = label ? document.getElementById('answer-value') : labelInput.value
    target?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  })
}

function startEditing(answer: Answer) {
  go({ edit: answer.id, add: undefined })
  nextTick(() => {
    document.getElementById('answer-value')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  })
}

function finishForm() {
  const key = formKey()
  const label = form.label.trim()
  const value = form.value.trim()
  const saved = data.value.saved
  if (key === 'new') save({ ...data.value, saved: [...saved, { id: newId(), label, value }] }, `Saved ${label}`)
  else if (saved.some((a) => a.id === key)) save({ ...data.value, saved: saved.map((a) => (a.id === key ? { ...a, label, value } : a)) }, 'Saved')
  else save({ ...data.value, edits: { ...data.value.edits, [key]: value } }, 'Saved')
  leaveForm()
}

function leaveForm() {
  const key = formKey()
  // Forget the draft: it was saved or cancelled on purpose.
  Object.assign(form, { label: '', value: '' })
  view.edit = ''
  view.adding = false
  delete unsaved[key]
  close({ edit: undefined, add: undefined })
}

function useOriginal(id: string) {
  const { [id]: _, ...edits } = data.value.edits
  save({ ...data.value, edits }, 'Back to what your resume says')
  leaveForm()
}

function remove(id: string) {
  const answer = data.value.saved.find((a) => a.id === id)
  save({ ...data.value, saved: data.value.saved.filter((a) => a.id !== id) }, `Deleted ${answer?.label}`, true)
  leaveForm()
}

function download() {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(data.value, null, 2)], { type: 'application/json' }))
  link.download = 'paste-resume-answers.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

function deleteAll() {
  save(emptyAnswers(), 'Deleted everything', true)
  draft.value = ''
  replaceState({ group: undefined, find: undefined })
  readView(new URLSearchParams(location.search))
}

const syncTabs = (event: StorageEvent) => {
  if (event.key === 'pasteresume:answers') data.value = loadAnswers()
}
let stopListening = () => {}

onMounted(() => {
  data.value = loadAnswers()
  readView(new URLSearchParams(location.search))
  loaded.value = true
  document.documentElement.removeAttribute('data-returning')
  stopListening = onBackOrForward((params) => {
    openedHere = false
    readView(params)
  })
  addEventListener('storage', syncTabs)
})
onBeforeUnmount(() => {
  stopListening()
  removeEventListener('storage', syncTabs)
})
</script>

<template>
  <input ref="picker" class="visually-hidden" type="file" tabindex="-1" aria-label="Resume file" accept=".pdf,.docx,.txt,.md,.json" @change="useFile(($event.target as HTMLInputElement).files?.[0])">

  <section v-if="showPaste" class="first-visit stack">
    <div class="stack-small">
      <h1>Paste your resume once. Copy the answers into any job form.</h1>
      <p class="muted">Your resume stays in this browser. Nothing is uploaded.</p>
    </div>
    <form
      class="card stack"
      :class="{ dragging }"
      @submit.prevent="useResume(draft)"
      @dragover.prevent="dragging = true"
      @dragleave="dragging = false"
      @drop.prevent="drop"
    >
      <label class="field">
        <span class="label">Resume text</span>
        <textarea id="resume-text" v-model="draft" rows="10" spellcheck="false" placeholder="Paste the whole resume here, or drop a PDF or Word file" />
      </label>
      <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
      <p v-if="view.resume" class="muted small">A new resume replaces the answers read from the old one, with any changes you made to them. Your own answers stay.</p>
      <div class="row">
        <button class="button primary" type="submit" :disabled="!loaded">Get my answers</button>
        <button class="button" type="button" :disabled="reading || !loaded" @click="picker?.click()">{{ reading ? 'Reading file' : 'Choose a file' }}</button>
        <button v-if="view.resume" class="button quiet" type="button" @click="close({ resume: undefined })">Cancel</button>
        <button v-else class="button quiet" type="button" :disabled="!loaded" @click="useResume(sampleResume)">Try a sample</button>
      </div>
    </form>
    <p v-if="!view.resume" class="muted small">Reads PDF, Word .docx and plain text. Have a backup? Choose it as the file.</p>
  </section>

  <section v-else class="stack">
    <div class="row between">
      <h1>Your answers</h1>
      <div class="row">
        <button class="button primary" type="button" @click="startAdding()">Add an answer</button>
        <button class="button" type="button" @click="go({ resume: '1', edit: undefined, add: undefined })">{{ data.resumeText ? 'Change resume' : 'Add resume' }}</button>
      </div>
    </div>

    <form v-if="view.adding || view.edit" class="card stack" @submit.prevent="finishForm" @keydown.esc="leaveForm">
      <h2>{{ view.adding ? 'Add an answer' : 'Edit answer' }}</h2>
      <label v-if="view.adding || data.saved.some((a) => a.id === view.edit)" class="field">
        <span class="label">Question or name</span>
        <input ref="labelInput" v-model="form.label" required maxlength="300" list="common-questions" placeholder="Why do you want to work here?">
        <datalist id="common-questions"><option v-for="q in unanswered" :key="q" :value="q" /></datalist>
      </label>
      <label class="field">
        <span class="label">{{ view.adding || data.saved.some((a) => a.id === view.edit) ? 'Answer' : form.label }}</span>
        <textarea id="answer-value" v-model="form.value" rows="4" :required="view.adding" />
      </label>
      <div class="row">
        <button class="button primary" type="submit">Save</button>
        <button class="button quiet" type="button" @click="leaveForm">Cancel</button>
        <button v-if="view.edit in data.edits" class="button quiet" type="button" @click="useOriginal(view.edit)">Use original</button>
        <button v-if="data.saved.some((a) => a.id === view.edit)" class="button quiet danger" type="button" @click="remove(view.edit)">Delete</button>
      </div>
    </form>
    <div class="stack-small">
      <label class="field">
        <span class="label">Find an answer</span>
        <input v-model="view.find" type="search" @input="replaceState({ find: view.find })">
      </label>
      <div class="chips" role="group" aria-label="Show">
        <button class="chip" type="button" :aria-pressed="!view.group" @click="go({ group: undefined, edit: undefined, add: undefined })">All</button>
        <button v-for="g in groups" :key="g.id" class="chip" type="button" :aria-pressed="view.group === g.id" @click="go({ group: g.id, edit: undefined, add: undefined })">{{ g.label }}</button>
      </div>
    </div>

    <p v-if="!shown.length" class="muted">{{ view.find ? `Nothing matches “${view.find}”.` : view.group === 'saved' ? 'You have not added any answers yet.' : 'Your resume had nothing for this part.' }}</p>

    <section v-for="group in shown" :key="group.id" class="stack-small" :aria-labelledby="`group-${group.id}`">
      <h2 :id="`group-${group.id}`">{{ group.label }}</h2>
      <div v-for="block in group.blocks" :key="block.key" class="block">
        <h3 v-if="block.under">{{ block.under }}</h3>
        <ul class="answers">
          <li v-for="answer in block.answers" :key="answer.id" class="answer" :class="{ copied: copiedId === answer.id }">
            <button class="copy" type="button" @click="copy(answer)">
              <span class="label">{{ answer.label }}</span>
              <span class="value">{{ answer.value || 'Empty' }}</span>
              <span class="state">{{ copiedId === answer.id ? 'Copied' : 'Copy' }}</span>
            </button>
            <button class="edit" type="button" :aria-label="`Edit ${answer.label}`" @click="startEditing(answer)">Edit</button>
          </li>
        </ul>
      </div>
    </section>

    <section v-if="unanswered.length" class="stack-small" aria-labelledby="common-label">
      <h2 id="common-label">Questions forms often ask</h2>
      <p class="muted small">Write each answer once and it joins your list.</p>
      <div class="chips">
        <button v-for="q in unanswered" :key="q" class="chip" type="button" @click="startAdding(q)">{{ q }}</button>
      </div>
    </section>

    <section class="stack-small backup">
      <h2>Keep a backup</h2>
      <p class="muted small">Your answers live only in this browser. Safari can clear them if you do not visit for a week.</p>
      <div class="row">
        <button class="button" type="button" @click="download">Download backup</button>
        <button class="button" type="button" :disabled="reading" @click="picker?.click()">Restore backup</button>
        <button class="button quiet danger" type="button" @click="deleteAll">Delete everything</button>
      </div>
    </section>
  </section>

  <div class="toast-area" role="status">
    <div v-if="toast" class="toast">
      <span>{{ toast.text }}</span>
      <button v-if="toast.undo" type="button" @click="toast.undo()">Undo</button>
    </div>
  </div>
</template>
