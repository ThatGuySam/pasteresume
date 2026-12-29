<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { allAnswers, answersFromResume, arrange, matches } from '../lib/all-answers'
import type { Answer } from '../lib/resume/answers'
import { type AnswerData, emptyAnswers, loadAnswers } from '../lib/store'

const loaded = ref(false)
const data = ref<AnswerData>(emptyAnswers())
const find = ref('')
const copiedId = ref('')
const problem = ref('')

const parsed = computed(() => answersFromResume(data.value.resumeText))
const answers = computed(() => allAnswers(parsed.value, data.value).filter((a) => a.value))
const shown = computed(() => arrange(answers.value.filter((a) => matches(a, find.value.trim().toLowerCase()))))
const copiedLabel = computed(() => answers.value.find((a) => a.id === copiedId.value)?.label)

async function copy(answer: Answer) {
  problem.value = ''
  try {
    await navigator.clipboard.writeText(answer.value)
    copiedId.value = answer.id
  } catch {
    copiedId.value = ''
    problem.value = 'This browser blocked copying.'
  }
}

const refresh = () => (data.value = loadAnswers())
const onStorage = (event: StorageEvent) => event.key === 'pasteresume:answers' && refresh()
onMounted(() => {
  refresh()
  loaded.value = true
  addEventListener('storage', onStorage)
  // Phones can bring back a page exactly as it was left, with old answers.
  addEventListener('pageshow', refresh)
})
onBeforeUnmount(() => {
  removeEventListener('storage', onStorage)
  removeEventListener('pageshow', refresh)
})
</script>

<template>
  <aside class="side" aria-labelledby="side-title">
    <div class="row between side-head">
      <h2 id="side-title">Your answers</h2>
      <a v-if="answers.length" class="side-link" href="/">Edit</a>
    </div>
    <p class="visually-hidden" role="status">{{ copiedLabel ? `Copied ${copiedLabel}` : '' }}</p>
    <p v-if="problem" class="problem" role="alert">{{ problem }}</p>
    <div v-if="loaded && !answers.length" class="stack-small">
      <p class="muted">Paste your resume and every answer shows up here, ready to copy while you apply.</p>
      <a class="button primary as-button" href="/">Paste my resume</a>
    </div>
    <template v-else-if="loaded">
      <label class="field">
        <span class="visually-hidden">Find an answer</span>
        <input v-model="find" type="search" placeholder="Find an answer">
      </label>
      <div class="side-list" tabindex="0" role="region" aria-label="Answers to copy">
        <p v-if="!shown.length" class="muted">Nothing matches “{{ find }}”.</p>
        <section v-for="group in shown" :key="group.id" class="side-group">
          <template v-for="block in group.blocks" :key="block.key">
            <h3>{{ block.under ?? group.label }}</h3>
            <ul>
              <li v-for="answer in block.answers" :key="answer.id">
                <button class="mini" type="button" :class="{ copied: copiedId === answer.id }" @click="copy(answer)">
                  <span class="label">{{ answer.label }}</span>
                  <span class="mini-value">{{ answer.value }}</span>
                  <span class="state">{{ copiedId === answer.id ? 'Copied' : 'Copy' }}</span>
                </button>
              </li>
            </ul>
          </template>
        </section>
      </div>
    </template>
  </aside>
</template>
