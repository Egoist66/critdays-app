<script setup lang="ts">
import { ref, computed } from 'vue'
import CalendarGrid from '../components/CalendarGrid.vue'
import { useCycleStore } from '../stores/cycle'
import { useCalendar, flowLabel } from '../composables/useCalendar'
import { useToast } from '../composables/useToast'
import { useAuth } from '../composables/useAuth'

const store = useCycleStore()
const { show } = useToast()
const { logout } = useAuth()
const {
  currentYear,
  currentMonth,
  monthLabel,
  isCurrentMonth,
  daysUntilNext,
  prevMonth,
  nextMonth,
} = useCalendar()

const selectedDate = ref('')
const showDetail = ref(false)
const activeTooltip = ref('')

const { currentUser } = useAuth()

const tooltips: Record<string, string> = {
  period: 'Фактические дни менструации, которые вы отметили',
  prediction: 'Прогнозируемые дни следующей менструации на основе среднего цикла',
  fertile: 'Фертильное окно — дни с наибольшей вероятностью зачатия (за 5 дней до и в день овуляции)',
  symptoms: 'Дни, в которые вы отметили хотя бы один симптом',
}

function toggleTooltip(key: string) {
  activeTooltip.value = activeTooltip.value === key ? '' : key
}

const moodEmojis = [
  { v: 1, e: '😢' },
  { v: 2, e: '😟' },
  { v: 3, e: '😐' },
  { v: 4, e: '🙂' },
  { v: 5, e: '😊' },
]

function onSelectDate(date: string) {
  selectedDate.value = date
  showDetail.value = true
}

const selectedLog = computed(() => store.getLogForDate(selectedDate.value))

function closeDetail() {
  showDetail.value = false
  selectedDate.value = ''
}

const formattedDate = computed(() => {
  if (!selectedDate.value) return ''
  return new Date(selectedDate.value + 'T12:00:00').toLocaleDateString('ru-RU', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
})
</script>

<template>
  <div class="flex-1 px-4 pt-4 pb-24">
    <div class="mb-5 bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/40 dark:to-pink-950/40 rounded-2xl p-4 border border-rose-200/60 dark:border-rose-800/40">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-xs text-rose-500 dark:text-rose-400 font-medium">Привет,</p>
          <h1 class="text-xl font-bold text-gray-800 dark:text-gray-100">{{ currentUser?.username }} 👋</h1>
        </div>
        <button
          class="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 text-xs font-medium rounded-xl hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/30 dark:hover:text-red-400 active:scale-95 transition-all"
          @click="logout"
          title="Выйти"
        >
          <span class="text-sm">⏻</span>
          <span>Выйти</span>
        </button>
      </div>
      <p class="text-sm text-rose-500 dark:text-rose-400 font-medium mt-1">
        <template v-if="store.isPeriodActive">
          🔴 Месячные идут · день {{ store.activeCycle!.days.length }}
        </template>
        <template v-else-if="daysUntilNext !== null">
          📅 След. через {{ daysUntilNext }} дн.
        </template>
        <template v-else>
          Начните записывать цикл
        </template>
      </p>
    </div>

    <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-4 mb-4">
      <div class="flex items-center justify-between mb-3">
        <div class="flex gap-1">
          <button
            v-if="!store.isPeriodActive"
            class="px-3 py-1.5 bg-rose-600 text-white text-xs font-semibold rounded-xl active:bg-rose-700 active:scale-95 transition-all shadow-lg shadow-rose-600/30"
            @click="() => { store.startPeriod(); show('Цикл начат') }"
          >
            🔴 Начать
          </button>
          <button
            v-else
            class="px-3 py-1.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-xl active:scale-95 transition-all"
            @click="() => { store.endPeriod(); show('Цикл завершён') }"
          >
            ⏹ Завершить
          </button>
        </div>
        <div class="flex items-center gap-2">
          <button
            class="w-7 h-7 flex items-center justify-center rounded-full hover:bg-rose-100 dark:hover:bg-gray-800 active:scale-90 transition-all text-gray-600 dark:text-gray-400 select-none text-lg"
            @click="prevMonth"
          >
            ‹
          </button>
          <span class="font-semibold text-gray-800 dark:text-gray-200 text-sm">{{ monthLabel }}</span>
          <button
            class="w-7 h-7 flex items-center justify-center rounded-full hover:bg-rose-100 dark:hover:bg-gray-800 active:scale-90 transition-all text-gray-600 dark:text-gray-400 select-none text-lg"
            @click="nextMonth"
          >
            ›
          </button>
        </div>
      </div>

      <CalendarGrid
        :year="currentYear"
        :month="currentMonth"
        :key="`${currentYear}-${currentMonth}`"
        @select="onSelectDate"
      />

      <div v-if="isCurrentMonth" class="relative mt-3 pt-3 border-t border-rose-100 dark:border-gray-800">
        <div class="flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400">
          <button class="flex items-center gap-1 relative active:scale-95 transition-transform" @click="toggleTooltip('period')">
            <span class="w-2 h-2 rounded-full bg-rose-400"></span> Месячные
            <span class="ml-0.5 text-[10px] text-rose-400">ⓘ</span>
            <div
              v-if="activeTooltip === 'period'"
              class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 px-2.5 py-1.5 bg-gray-900 dark:bg-gray-700 text-white text-[11px] leading-tight rounded-lg shadow-lg z-10 text-center pointer-events-none"
            >
              {{ tooltips.period }}
            </div>
          </button>
          <button class="flex items-center gap-1 relative active:scale-95 transition-transform" @click="toggleTooltip('prediction')">
            <span class="w-2 h-2 rounded-full bg-rose-300"></span> Прогноз
            <span class="ml-0.5 text-[10px] text-rose-400">ⓘ</span>
            <div
              v-if="activeTooltip === 'prediction'"
              class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 px-2.5 py-1.5 bg-gray-900 dark:bg-gray-700 text-white text-[11px] leading-tight rounded-lg shadow-lg z-10 text-center pointer-events-none"
            >
              {{ tooltips.prediction }}
            </div>
          </button>
          <button class="flex items-center gap-1 relative active:scale-95 transition-transform" @click="toggleTooltip('fertile')">
            <span class="w-2 h-2 rounded-full bg-green-400"></span> Фертильные
            <span class="ml-0.5 text-[10px] text-rose-400">ⓘ</span>
            <div
              v-if="activeTooltip === 'fertile'"
              class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 px-2.5 py-1.5 bg-gray-900 dark:bg-gray-700 text-white text-[11px] leading-tight rounded-lg shadow-lg z-10 text-center pointer-events-none"
            >
              {{ tooltips.fertile }}
            </div>
          </button>
          <button class="flex items-center gap-1 relative active:scale-95 transition-transform" @click="toggleTooltip('symptoms')">
            <span class="w-2 h-2 rounded-full bg-amber-400"></span> Симптомы
            <span class="ml-0.5 text-[10px] text-rose-400">ⓘ</span>
            <div
              v-if="activeTooltip === 'symptoms'"
              class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 px-2.5 py-1.5 bg-gray-900 dark:bg-gray-700 text-white text-[11px] leading-tight rounded-lg shadow-lg z-10 text-center pointer-events-none"
            >
              {{ tooltips.symptoms }}
            </div>
          </button>
        </div>
      </div>
    </div>

    <div v-if="showDetail && selectedDate" class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-4 animate-fade-in">
      <div class="flex items-center justify-between mb-3">
        <h3 class="font-semibold text-gray-800 dark:text-gray-200 capitalize">{{ formattedDate }}</h3>
        <button class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-lg leading-none" @click="closeDetail">✕</button>
      </div>

      <template v-if="selectedLog">
        <div class="flex items-center gap-2 mb-2">
          <span class="text-sm font-medium text-gray-600 dark:text-gray-400">Кровотечение:</span>
          <span class="text-sm font-semibold text-rose-600 dark:text-rose-400">{{ flowLabel(selectedLog.flow) }}</span>
        </div>
        <div v-if="selectedLog.symptoms.length" class="mb-2">
          <span class="text-sm font-medium text-gray-600 dark:text-gray-400">Симптомы:</span>
          <div class="flex flex-wrap gap-1 mt-1">
            <span v-for="s in selectedLog.symptoms" :key="s" class="px-2 py-0.5 bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 text-xs rounded-full">{{ s }}</span>
          </div>
        </div>
        <div v-if="selectedLog.mood" class="mb-2">
          <span class="text-sm font-medium text-gray-600 dark:text-gray-400">Настроение:</span>
          <span class="text-sm ml-1">
            <template v-for="m in moodEmojis" :key="m.v">
              <template v-if="selectedLog.mood === m.v">{{ m.e }}</template>
            </template>
          </span>
        </div>
        <p v-if="selectedLog.notes" class="text-sm text-gray-600 dark:text-gray-400 mt-1 italic">「{{ selectedLog.notes }}」</p>
      </template>
      <p v-else class="text-sm text-gray-400 dark:text-gray-500">Нет записи за этот день</p>
    </div>
  </div>
</template>

<style scoped>
@keyframes fade-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in {
  animation: fade-in 0.2s ease-out;
}
</style>
