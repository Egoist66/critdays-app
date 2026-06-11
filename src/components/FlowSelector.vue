<script setup lang="ts">
import type { FlowLevel } from '../types'
import { FLOW_LABELS } from '../types'

const model = defineModel<FlowLevel>({ required: true })

const levels: FlowLevel[] = [1, 2, 3]

const colors: Partial<Record<FlowLevel, string>> = {
  1: 'bg-rose-200 dark:bg-rose-800/60 text-rose-900 dark:text-rose-200 border-rose-300 dark:border-rose-700',
  2: 'bg-rose-400 dark:bg-rose-600 text-white border-rose-500 dark:border-rose-500',
  3: 'bg-rose-600 text-white border-rose-700',
}
</script>

<template>
  <div class="flex gap-3">
    <button
      v-for="level in levels"
      :key="level"
      class="flex-1 py-3 rounded-xl border-2 font-medium text-sm transition-all active:scale-95"
      :class="model === level ? colors[level] : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border-gray-200 dark:border-gray-700'"
      @click="model = level"
    >
      {{ FLOW_LABELS[level] }}
    </button>
  </div>
</template>
