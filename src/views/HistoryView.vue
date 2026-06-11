<script setup lang="ts">
import { ref, computed } from 'vue'
import { useCycleStore } from '../stores/cycle'
import { MOODS, FLOW_LABELS } from '../types'
import { useToast } from '../composables/useToast'

const store = useCycleStore()
const { show } = useToast()
const expandedId = ref<string | null>(null)
const showClearConfirm = ref(false)

const cycles = computed(() => store.cycleHistory.filter(c => c.endDate))

function formatDate(date: string) {
  return new Date(date + 'T12:00:00').toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })
}

function formatDateFull(date: string) {
  return new Date(date + 'T12:00:00').toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' })
}

function formatTime(iso?: string) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

function cycleLength(c: { startDate: string; endDate?: string }) {
  if (!c.endDate) return 0
  const start = new Date(c.startDate).getTime()
  const end = new Date(c.endDate).getTime()
  return Math.round((end - start) / 86400000) + 1
}

function moodEmoji(val: number) {
  return MOODS.find(m => m.value === val)?.label ?? ''
}

function toggleExpand(id: string) {
  expandedId.value = expandedId.value === id ? null : id
}

function clearHistory() {
  showClearConfirm.value = true
}

function confirmClear() {
  store.clearAllData()
  showClearConfirm.value = false
  show('История циклов очищена', 'info')
}
</script>

<template>
  <div class="flex-1 px-4 pt-4 pb-24">
    <div class="flex items-center justify-between mb-1">
      <h1 class="text-2xl font-bold text-gray-800 dark:text-gray-100">История циклов</h1>
      <button
        v-if="cycles.length"
        class="text-xs text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 transition-colors px-2 py-1 rounded-lg active:bg-red-50 dark:active:bg-red-900/20"
        @click="clearHistory"
      >
        🗑 Очистить
      </button>
    </div>
    <p class="text-sm text-gray-500 dark:text-gray-400 mb-5">Все завершённые циклы</p>

    <div v-if="cycles.length === 0" class="text-center py-16">
      <span class="text-4xl">📋</span>
      <p class="text-gray-400 dark:text-gray-500 mt-3">История пуста</p>
      <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">Завершённые циклы появятся здесь</p>
    </div>

    <div class="space-y-2">
      <div
        v-for="cycle in cycles"
        :key="cycle.id"
        class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 overflow-hidden transition-all"
      >
        <div
          class="p-4 cursor-pointer active:bg-rose-50/50 dark:active:bg-gray-800/50 select-none"
          @click="toggleExpand(cycle.id)"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm font-semibold text-gray-800 dark:text-gray-200">
              {{ formatDate(cycle.startDate) }} – {{ formatDate(cycle.endDate!) }}
            </span>
            <div class="flex items-center gap-2">
              <span class="text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-900/30 px-2 py-1 rounded-full">
                {{ cycleLength(cycle) }} дн.
              </span>
              <span
                class="text-gray-400 text-xs transition-transform duration-200"
                :class="expandedId === cycle.id ? 'rotate-180' : ''"
              >▼</span>
            </div>
          </div>
          <div class="flex items-center gap-2 text-[10px] text-gray-400 dark:text-gray-500 mb-1">
            <template v-if="cycle.createdAt">
              <span>🕐 {{ formatTime(cycle.createdAt) }}</span>
            </template>
            <template v-if="cycle.updatedAt && cycle.updatedAt !== cycle.createdAt">
              <span class="text-gray-300 dark:text-gray-600">·</span>
              <span>обновлено {{ formatTime(cycle.updatedAt) }}</span>
            </template>
          </div>

          <div class="flex gap-1 mt-2">
            <div
              v-for="day in cycle.days"
              :key="day.date"
              class="h-2 flex-1 rounded-sm"
              :class="[
                day.flow === 1 ? 'bg-rose-200 dark:bg-rose-800/60' :
                day.flow === 2 ? 'bg-rose-400 dark:bg-rose-600' :
                day.flow === 3 ? 'bg-rose-600' : 'bg-gray-100 dark:bg-gray-800'
              ]"
              :title="`${day.date}: ${FLOW_LABELS[day.flow]}`"
            ></div>
          </div>

          <div v-if="cycle.days.some(d => d.symptoms.length)" class="flex flex-wrap gap-1 mt-2">
            <span
              v-for="sym in [...new Set(cycle.days.flatMap(d => d.symptoms))]"
              :key="sym"
              class="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-[10px] rounded"
            >
              {{ sym }}
            </span>
          </div>
        </div>

        <div
          v-if="expandedId === cycle.id"
          class="border-t border-rose-100 dark:border-gray-800"
        >
          <div class="p-4 space-y-2.5">
            <div class="flex items-center justify-between text-[11px] text-gray-500 dark:text-gray-400 px-1">
              <span class="font-medium text-gray-600 dark:text-gray-300">День</span>
              <span class="font-medium text-gray-600 dark:text-gray-300">Выделения</span>
            </div>

            <div
              v-for="day in cycle.days"
              :key="day.date"
              class="bg-gray-50/50 dark:bg-gray-800/30 rounded-xl p-3"
            >
              <div class="flex items-center justify-between mb-1.5">
                <div class="flex items-center gap-1.5">
                  <span class="text-xs font-medium text-gray-700 dark:text-gray-300">
                    {{ formatDateFull(day.date) }}
                  </span>
                  <span v-if="day.createdAt" class="text-[10px] text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700/50 px-1.5 py-0.5 rounded">
                    {{ formatTime(day.createdAt) }}
                  </span>
                </div>
                <span
                  class="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                  :class="{
                    'bg-rose-200 text-rose-900': day.flow === 1,
                    'bg-rose-400 text-white': day.flow === 2,
                    'bg-rose-600 text-white': day.flow === 3,
                    'bg-gray-100 dark:bg-gray-700 text-gray-500': day.flow === 0,
                  }"
                >
                  {{ FLOW_LABELS[day.flow] }}
                </span>
              </div>

              <div class="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <span class="flex items-center gap-1">
                  <span>{{ moodEmoji(day.mood) || '😐' }}</span>
                  <span>{{ MOODS.find(m => m.value === day.mood)?.name ?? '' }}</span>
                </span>
                <span v-if="day.symptoms.length" class="text-amber-500">
                  {{ day.symptoms.length }} {{ day.symptoms.length === 1 ? 'симптом' : 'симптом(а/ов)' }}
                </span>
              </div>

              <div v-if="day.symptoms.length" class="flex flex-wrap gap-1 mt-1.5">
                <span
                  v-for="s in day.symptoms"
                  :key="s"
                  class="px-1.5 py-0.5 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 text-[10px] rounded"
                >
                  {{ s }}
                </span>
              </div>

              <p v-if="day.notes" class="text-xs text-gray-500 dark:text-gray-400 italic mt-1.5 leading-relaxed">
                «{{ day.notes }}»
              </p>
            </div>

            <div class="bg-rose-50/50 dark:bg-gray-800/40 rounded-xl p-3 text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
              <span class="font-medium text-gray-700 dark:text-gray-300">Всего дней:</span>
              {{ cycle.days.length }} ·
              <span class="font-medium text-gray-700 dark:text-gray-300">С симптомами:</span>
              {{ cycle.days.filter(d => d.symptoms.length).length }} ·
              <span class="font-medium text-gray-700 dark:text-gray-300">Настроение:</span>
              {{ (cycle.days.reduce((s, d) => s + d.mood, 0) / cycle.days.length).toFixed(1) }}/5
            </div>
          </div>
        </div>
      </div>
    </div>

    <Teleport to="body">
      <div
        v-if="showClearConfirm"
        class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-6"
        @click.self="showClearConfirm = false"
      >
        <div class="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-6 max-w-xs w-full animate-pop">
          <div class="text-center mb-4">
            <div class="w-14 h-14 mx-auto mb-3 bg-red-50 dark:bg-red-900/30 rounded-full flex items-center justify-center">
              <span class="text-2xl">🗑</span>
            </div>
            <h3 class="text-sm font-bold text-gray-800 dark:text-gray-200">Очистить историю?</h3>
            <p class="text-xs text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
              Все записанные циклы и данные будут безвозвратно удалены.
            </p>
            <p class="text-xs text-rose-500 dark:text-rose-400 font-medium mt-1">Это действие нельзя отменить.</p>
          </div>
          <div class="flex gap-2.5">
            <button
              class="flex-1 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-sm font-medium rounded-xl active:scale-95 transition-all"
              @click="showClearConfirm = false"
            >
              Отмена
            </button>
            <button
              class="flex-1 py-2.5 bg-red-600 text-white text-sm font-bold rounded-xl active:bg-red-700 active:scale-95 transition-all shadow-lg shadow-red-600/30"
              @click="confirmClear"
            >
              Удалить всё
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped></style>

<style>
@keyframes pop {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}
.animate-pop {
  animation: pop 0.2s ease-out;
}
</style>
