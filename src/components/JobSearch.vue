<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { buildQuery, defaultSearch, googleUrl, type JobSearch, type PeriodId, periods, perks, salaryLimit, searchFromParams, searchToParams, searchWindows } from '../lib/jobs'
import { loadSearch, saveSearch } from '../lib/store'
import AnswerPanel from './AnswerPanel.vue'
import { onBackOrForward, pushState, replaceState } from '../lib/url-state'

// On a slow connection someone can fill the form before this code arrives. Keep what they entered.
function enteredEarly(): JobSearch | undefined {
  const form = import.meta.env.SSR ? null : document.querySelector<HTMLFormElement>('#job-form')
  if (!form) return undefined
  const fields = new FormData(form)
  const text = (name: string) => String(fields.get(name) ?? '')
  const params = new URLSearchParams({ terms: text('terms'), salary: fields.has('salary') ? '' : 'off', min: text('min'), max: text('max'), period: text('period'), perks: fields.getAll('perks').join(',') })
  return searchFromParams(params)
}

const early = enteredEarly()
const search = reactive<JobSearch>(early ?? { ...defaultSearch, perks: [] })
const loaded = ref(false)
const showResults = ref(false)
const problem = ref('')
// Phones show one side at a time. Wide screens show both.
const panel = ref<'searches' | 'answers'>('searches')

const results = computed(() =>
  searchWindows(search.period).map((window) => {
    const query = buildQuery(search, window)
    return { ...window, query, href: googleUrl(query) }
  }),
)
const summary = computed(() => [search.terms, ...perks.filter((p) => search.perks.includes(p.id)).map((p) => p.label)].join(', '))

function readUrl(params: URLSearchParams) {
  Object.assign(search, searchFromParams(params))
  showResults.value = params.get('show') === '1' && !!search.terms.trim()
  panel.value = params.get('panel') === 'answers' ? 'answers' : 'searches'
  problem.value = ''
}

function showPanel(next: 'searches' | 'answers') {
  panel.value = next
  pushState({ panel: next === 'answers' ? next : undefined })
}

/** Typing changes the current address. It does not add Back steps. */
function changed() {
  replaceState(searchToParams(search))
  saveSearch({ ...search })
}

function setPeriod(period: PeriodId) {
  search.period = period
  saveSearch({ ...search })
  // On the results, each choice is a step Back can undo.
  if (showResults.value) pushState(searchToParams(search))
  else replaceState(searchToParams(search))
}

function setSalary(event: Event) {
  search.salary = (event.target as HTMLInputElement).checked
  saveSearch({ ...search })
  if (showResults.value) pushState(searchToParams(search))
  else replaceState(searchToParams(search))
}

const dollars = (n: number) => `$${Number(n || 0).toLocaleString('en-US')}`

function submit() {
  search.min = Number(search.min) || 0
  search.max = Number(search.max) || defaultSearch.max
  if (search.salary && search.min > search.max) {
    problem.value = 'The lowest salary is more than the highest. Swap them to search.'
    return
  }
  problem.value = ''
  changed()
  pushState({ show: '1' })
  showResults.value = true
  window.scrollTo({ top: 0 })
}

function editSearch() {
  pushState({ show: undefined })
  showResults.value = false
}

let stopListening = () => {}
onMounted(() => {
  const params = new URLSearchParams(location.search)
  const known = ['terms', 'salary', 'min', 'max', 'perks', 'period', 'show', 'panel']
  if (early && Object.values(searchToParams(early)).some(Boolean)) {
    changed()
  } else if (known.some((key) => params.has(key))) {
    readUrl(params)
  } else {
    // A plain visit picks up the last search from this browser and puts it in the address.
    const last = loadSearch()
    if (last?.terms) {
      const clean = Object.entries(searchToParams({ ...defaultSearch, ...last })).filter((e): e is [string, string] => !!e[1])
      replaceState({ ...Object.fromEntries(clean), show: '1' })
      readUrl(new URLSearchParams(location.search))
    }
  }
  loaded.value = true
  document.documentElement.removeAttribute('data-returning')
  stopListening = onBackOrForward(readUrl)
})
onBeforeUnmount(() => stopListening())
</script>

<template>
  <div class="workspace" :data-panel="panel">
  <div class="panel-switch chips" role="group" aria-label="Show">
    <button class="chip" type="button" :aria-pressed="panel === 'searches'" @click="showPanel('searches')">Searches</button>
    <button class="chip" type="button" :aria-pressed="panel === 'answers'" @click="showPanel('answers')">Your answers</button>
  </div>
  <div class="searches">
  <section v-if="!showResults" class="first-visit stack">
    <div class="stack-small">
      <h1>Find jobs on company hiring sites</h1>
      <p class="muted">Searches Google for openings posted straight to Greenhouse, Lever, Ashby and other sites companies hire with.</p>
    </div>
    <form id="job-form" class="card stack" @submit.prevent="submit">
      <label class="field">
        <span class="label">Job</span>
        <input v-model="search.terms" name="terms" required placeholder="Marketing Director" @input="changed">
      </label>
      <div class="row"><label class="chip"><input type="checkbox" name="salary" :checked="search.salary" @change="setSalary">Search by salary</label></div>
      <div v-if="search.salary" class="pair">
        <label class="field">
          <span class="label">Lowest salary</span>
          <input v-model.number="search.min" name="min" type="number" inputmode="numeric" min="0" :max="salaryLimit" step="any" @input="changed">
        </label>
        <label class="field">
          <span class="label">Highest salary</span>
          <input v-model.number="search.max" name="max" type="number" inputmode="numeric" min="0" :max="salaryLimit" step="any" @input="changed">
        </label>
      </div>
      <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
      <fieldset>
        <legend class="label">Perks</legend>
        <div class="chips">
          <label v-for="perk in perks" :key="perk.id" class="chip"><input v-model="search.perks" name="perks" type="checkbox" :value="perk.id" @change="changed">{{ perk.label }}</label>
        </div>
      </fieldset>
      <fieldset>
        <legend class="label">Each search covers</legend>
        <div class="chips">
          <label v-for="p in periods" :key="p.id" class="chip"><input type="radio" name="period" :value="p.id" :checked="search.period === p.id" @change="setPeriod(p.id)">{{ p.label }}</label>
        </div>
      </fieldset>
      <div class="row"><button class="button primary" type="submit" :disabled="!loaded">Show searches</button></div>
    </form>
  </section>

  <section v-else class="stack">
    <div class="row between">
      <h1>{{ summary }}</h1>
      <button class="button" type="button" @click="editSearch">Edit search</button>
    </div>
    <fieldset>
      <legend class="label">Each search covers</legend>
      <div class="chips">
        <label v-for="p in periods" :key="p.id" class="chip"><input type="radio" name="period" :value="p.id" :checked="search.period === p.id" @change="setPeriod(p.id)">{{ p.label }}</label>
      </div>
    </fieldset>
    <div class="row"><label class="chip"><input type="checkbox" :checked="search.salary" @change="setSalary">Salary {{ dollars(search.min) }} to {{ dollars(search.max) }}</label></div>
    <p class="muted small">Each one opens a Google search of hiring sites for that stretch of time.</p>
    <ul class="answers">
      <li v-for="result in results" :key="result.after" class="answer">
        <a class="copy" :href="result.href" target="_blank" rel="noopener">
          <span class="value strong">{{ result.label }}</span>
          <span class="state">Search Google</span>
        </a>
      </li>
    </ul>
  </section>
  </div>
  <AnswerPanel />
  </div>
</template>
