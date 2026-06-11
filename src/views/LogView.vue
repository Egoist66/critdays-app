<script setup lang="ts">
import FlowSelector from '../components/FlowSelector.vue'
import SymptomSelector from '../components/SymptomSelector.vue'
import { MOODS } from '../types'
import { useDayLog } from '../composables/useDayLog'
import { useToast } from '../composables/useToast'

const { show } = useToast()
const {
  dateStr,
  flow,
  symptoms,
  mood,
  notes,
  dateLabel,
  save,
} = useDayLog()

function handleSave() {
  if (!dateStr.value) {
    show('Выберите дату', 'error')
    return
  }
  save()
  show('Запись за ' + new Date(dateStr.value + 'T12:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }) + ' сохранена')
}
</script>

<template>
  <div class="flex-1 px-4 pt-4 pb-24">
    <h1 class="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-1">Запись дня</h1>
    <p class="text-sm text-gray-500 dark:text-gray-400 mb-5">Отмечайте симптомы и самочувствие</p>

    <div class="mb-4">
      <input
        type="date"
        v-model="dateStr"
        required
        class="w-full px-4 py-2.5 bg-white dark:bg-gray-900 border border-rose-200 dark:border-gray-700 rounded-xl text-sm text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-rose-400"
      />
      <p class="text-xs text-gray-400 mt-1 capitalize">{{ dateLabel }}</p>
    </div>

    <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-4 mb-3">
      <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Кровотечение</label>
      <FlowSelector v-model="flow" />
    </div>

    <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-4 mb-3">
      <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Симптомы</label>
      <SymptomSelector v-model="symptoms" />
    </div>

    <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-4 mb-3">
      <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Настроение</label>
      <div class="flex gap-2">
        <button
          v-for="m in MOODS"
          :key="m.value"
          class="flex-1 py-2.5 rounded-xl border-2 text-center text-lg transition-all active:scale-95"
          :class="mood === m.value
            ? 'border-rose-400 bg-rose-50 dark:bg-rose-900/30 dark:border-rose-600'
            : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800'"
          @click="mood = m.value"
        >
          {{ m.label }}
        </button>
      </div>
    </div>

    <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-4 mb-5">
      <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Заметки</label>
      <textarea
        v-model="notes"
        rows="3"
        placeholder="Самочувствие, активность, что‑то ещё..."
        class="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-800 dark:text-gray-200 resize-none focus:outline-none focus:ring-2 focus:ring-rose-400 placeholder-gray-400"
      ></textarea>
    </div>

    <button
      class="w-full py-3.5 bg-rose-600 text-white font-semibold rounded-xl active:bg-rose-700 active:scale-[0.98] transition-all shadow-lg shadow-rose-600/30"
      @click="handleSave"
    >
      Сохранить
    </button>
  </div>
</template>
