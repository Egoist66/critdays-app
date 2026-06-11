<script setup lang="ts">
import { SYMPTOMS } from '../types'

const model = defineModel<string[]>({ required: true })

function toggle(symptom: string) {
  if (model.value.includes(symptom)) {
    model.value = model.value.filter(s => s !== symptom)
  } else {
    model.value = [...model.value, symptom]
  }
}
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <button
      v-for="symptom in SYMPTOMS"
      :key="symptom"
      class="px-3 py-1.5 rounded-full text-xs font-medium border transition-all active:scale-90"
      :class="model.includes(symptom)
        ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-700'
        : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700'"
      @click="toggle(symptom)"
    >
      {{ symptom }}
    </button>
  </div>
</template>
