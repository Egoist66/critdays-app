<script setup lang="ts">
import { computed, ref, onMounted, watch, nextTick } from 'vue'
import { useCycleStore } from '../stores/cycle'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const store = useCycleStore()
const s = computed(() => store.stats)
const chartCanvas = ref<HTMLCanvasElement | null>(null)
const symptomChartCanvas = ref<HTMLCanvasElement | null>(null)
const cycleFlowChart = ref<HTMLCanvasElement | null>(null)
let chart: Chart | null = null
let symptomChart: Chart | null = null
let flowChart: Chart | null = null

const selectedCycleId = ref<string>('all')

const cycleOptions = computed(() => {
  const opts: { id: string; label: string }[] = [{ id: 'all', label: 'Все циклы' }]
  for (const c of store.cycleHistory) {
    const start = new Date(c.startDate).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
    const startTime = c.createdAt ? new Date(c.createdAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : ''
    if (c.endDate) {
      const end = new Date(c.endDate).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
      const endTime = c.updatedAt ? new Date(c.updatedAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) : ''
      opts.push({ id: c.id, label: `${start} ${startTime} – ${end} ${endTime}` })
    } else {
      opts.push({ id: c.id, label: `${start} ${startTime} · активный` })
    }
  }
  return opts
})

const selectedCycle = computed(() => {
  if (selectedCycleId.value === 'all') return null
  return store.cycles.find(c => c.id === selectedCycleId.value) ?? null
})

const daysUntilNext = computed(() => {
  if (!store.prediction) return '—'
  const diff = Math.ceil((new Date(store.prediction.start).getTime() - Date.now()) / 86400000)
  return diff > 0 ? `${diff} дн.` : 'Сегодня'
})

const cycleVariation = computed(() => {
  if (s.value.totalCycles < 2) return '—'
  const diff = s.value.longest - s.value.shortest
  return `${diff} дн.`
})

const predictionRange = computed(() => {
  if (!store.prediction) return null
  return {
    start: new Date(store.prediction.start).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
    end: new Date(store.prediction.end).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
  }
})

const chartLabels = computed(() => {
  const completed = store.cycleHistory.filter(c => c.endDate).reverse()
  return completed.map((_, i) => `Цикл ${i + 1}`)
})

const cycleLengths = computed(() => {
  const completed = store.cycleHistory.filter(c => c.endDate).reverse()
  return completed.map(c => {
    const start = new Date(c.startDate).getTime()
    const end = new Date(c.endDate!).getTime()
    return Math.round((end - start) / 86400000) + 1
  })
})

const activeSymFreq = computed(() => {
  const cycles = selectedCycle.value ? [selectedCycle.value] : store.cycles
  const freq: Record<string, number> = {}
  for (const cycle of cycles) {
    for (const day of cycle.days) {
      for (const sym of day.symptoms) {
        freq[sym] = (freq[sym] || 0) + 1
      }
    }
  }
  const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1])
  return {
    labels: sorted.map(([name]) => name.length > 12 ? name.slice(0, 12) + '…' : name),
    data: sorted.map(([, count]) => count),
  }
})

const cycleFlowData = computed(() => {
  const c = selectedCycle.value
  if (!c) return null
  return c.days.map(d => ({
    date: new Date(d.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }),
    flow: d.flow,
  }))
})

const cycleLength = computed(() => {
  const c = selectedCycle.value
  if (!c) return null
  if (c.endDate) {
    return Math.round((new Date(c.endDate).getTime() - new Date(c.startDate).getTime()) / 86400000) + 1
  }
  return Math.round((Date.now() - new Date(c.startDate).getTime()) / 86400000) + 1
})

const cyclePeriodDays = computed(() => {
  const c = selectedCycle.value
  if (!c) return null
  return c.days.filter(d => d.flow > 0).length
})

const cycleAvgMood = computed(() => {
  const c = selectedCycle.value
  if (!c) return null
  if (c.days.length === 0) return 0
  return (c.days.reduce((s, d) => s + d.mood, 0) / c.days.length).toFixed(1)
})

function buildChart() {
  if (!chartCanvas.value) return
  if (chart) chart.destroy()
  const isDark = document.documentElement.classList.contains('dark')
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'
  const textColor = isDark ? '#9ca3af' : '#6b7280'
  chart = new Chart(chartCanvas.value, {
    type: 'bar',
    data: {
      labels: chartLabels.value,
      datasets: [{
        label: 'Длительность цикла (дни)',
        data: cycleLengths.value,
        backgroundColor: 'rgba(225, 29, 72, 0.6)',
        borderColor: '#e11d48',
        borderWidth: 2,
        borderRadius: 6,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: gridColor }, ticks: { color: textColor, font: { size: 11 } } },
        y: { grid: { color: gridColor }, ticks: { color: textColor, font: { size: 11 } }, beginAtZero: true },
      },
    },
  })
}

function buildSymptomChart() {
  if (!symptomChartCanvas.value) return
  if (symptomChart) symptomChart.destroy()
  const sf = activeSymFreq.value
  if (sf.labels.length === 0) return
  const colors = ['#e11d48','#f43f5e','#fb7185','#fda4af','#be123c','#9f1239','#881337','#fecdd3']
  symptomChart = new Chart(symptomChartCanvas.value, {
    type: 'doughnut',
    data: {
      labels: sf.labels,
      datasets: [{
        data: sf.data,
        backgroundColor: colors.slice(0, sf.labels.length),
        borderWidth: 2,
        borderColor: document.documentElement.classList.contains('dark') ? '#1f2937' : '#ffffff',
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { padding: 12, usePointStyle: true, font: { size: 11 } } },
      },
    },
  })
}

function buildFlowChart() {
  if (!cycleFlowChart.value) return
  if (flowChart) flowChart.destroy()
  const data = cycleFlowData.value
  if (!data) return
  const isDark = document.documentElement.classList.contains('dark')
  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'
  const textColor = isDark ? '#9ca3af' : '#6b7280'
  flowChart = new Chart(cycleFlowChart.value, {
    type: 'bar',
    data: {
      labels: data.map(d => d.date),
      datasets: [{
        label: 'Интенсивность',
        data: data.map(d => d.flow),
        backgroundColor: data.map(d =>
          d.flow === 0 ? 'rgba(156,163,175,0.3)' :
          d.flow === 1 ? 'rgba(251,113,133,0.5)' :
          d.flow === 2 ? 'rgba(244,63,94,0.7)' : 'rgba(225,29,72,0.9)'
        ),
        borderColor: data.map(d =>
          d.flow === 0 ? '#9ca3af' :
          d.flow === 1 ? '#fb7185' :
          d.flow === 2 ? '#f43f5e' : '#e11d48'
        ),
        borderWidth: 1,
        borderRadius: 4,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { color: textColor, font: { size: 10 } } },
        y: { grid: { color: gridColor }, ticks: { color: textColor, font: { size: 10 } }, min: 0, max: 3 },
      },
    },
  })
}

onMounted(() => {
  buildChart()
  buildSymptomChart()
})

watch([chartLabels, cycleLengths], () => { nextTick(buildChart) })
watch([selectedCycleId], () => {
  nextTick(() => {
    buildSymptomChart()
    buildFlowChart()
  })
})
</script>

<template>
  <div class="flex-1 px-4 pt-4 pb-24">
    <h1 class="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-1">Статистика</h1>
    <p class="text-sm text-gray-500 dark:text-gray-400 mb-5">Анализ вашего цикла</p>

    <div v-if="s.totalCycles === 0" class="text-center py-16">
      <span class="text-4xl">📊</span>
      <p class="text-gray-400 dark:text-gray-500 mt-3">Пока нет данных</p>
      <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">Начните записывать цикл в календаре</p>
    </div>

    <template v-else>
      <div class="relative mb-4">
        <select
          v-model="selectedCycleId"
          class="appearance-none w-full px-4 py-2.5 bg-white dark:bg-gray-900 border border-rose-200 dark:border-gray-700 rounded-xl text-sm text-gray-700 dark:text-gray-300 outline-none focus:border-rose-400 dark:focus:border-rose-500 transition-colors cursor-pointer"
        >
          <option
            v-for="opt in cycleOptions"
            :key="opt.id"
            :value="opt.id"
          >{{ opt.label }}</option>
        </select>
        <span class="absolute right-3 top-1/2 -translate-y-1/2 text-rose-400 text-xs pointer-events-none">▼</span>
      </div>

      <template v-if="selectedCycle">
        <div class="grid grid-cols-3 gap-2 mb-3">
          <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-3 text-center">
            <p class="text-lg font-bold text-rose-600 dark:text-rose-400">{{ cycleLength }}</p>
            <p class="text-[10px] text-gray-400 dark:text-gray-500">длина<br>цикла</p>
          </div>
          <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-3 text-center">
            <p class="text-lg font-bold text-rose-600 dark:text-rose-400">{{ cyclePeriodDays }}</p>
            <p class="text-[10px] text-gray-400 dark:text-gray-500">дней с<br>месячными</p>
          </div>
          <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-3 text-center">
            <p class="text-lg font-bold text-gray-800 dark:text-gray-200">{{ cycleAvgMood }}</p>
            <p class="text-[10px] text-gray-400 dark:text-gray-500">среднее<br>настроение</p>
          </div>
        </div>

        <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-4 mb-3">
          <h2 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Интенсивность по дням</h2>
          <div class="h-36">
            <canvas ref="cycleFlowChart"></canvas>
          </div>
        </div>
      </template>

      <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-4 mb-3">
        <h2 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Прогноз</h2>
        <div v-if="predictionRange" class="flex items-center justify-between mb-2">
          <span class="text-sm text-gray-500 dark:text-gray-400">Следующие месячные</span>
          <span class="text-sm font-semibold text-rose-600 dark:text-rose-400">{{ predictionRange.start }} – {{ predictionRange.end }}</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-sm text-gray-500 dark:text-gray-400">Осталось</span>
          <span class="text-sm font-semibold text-gray-800 dark:text-gray-200">{{ daysUntilNext }}</span>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3 mb-3">
        <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-4">
          <p class="text-2xl font-bold text-rose-600 dark:text-rose-400">{{ s.avgCycle }}</p>
          <p class="text-xs text-gray-400 dark:text-gray-500">средняя длина<br>цикла (дни)</p>
        </div>
        <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-4">
          <p class="text-2xl font-bold text-rose-600 dark:text-rose-400">{{ s.avgPeriod }}</p>
          <p class="text-xs text-gray-400 dark:text-gray-500">средняя длина<br>месячных (дни)</p>
        </div>
        <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-4">
          <p class="text-2xl font-bold text-gray-800 dark:text-gray-200">{{ s.totalCycles }}</p>
          <p class="text-xs text-gray-400 dark:text-gray-500">записанных<br>циклов</p>
        </div>
        <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-4">
          <p class="text-2xl font-bold text-gray-800 dark:text-gray-200">{{ cycleVariation }}</p>
          <p class="text-xs text-gray-400 dark:text-gray-500">вариация<br>цикла</p>
        </div>
      </div>

      <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-4 mb-3">
        <h2 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Длительность циклов</h2>
        <div class="h-48">
          <canvas ref="chartCanvas"></canvas>
        </div>
      </div>

      <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-4 mb-3">
        <h2 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Симптомы</h2>
        <div class="h-48 flex items-center justify-center">
          <canvas v-if="activeSymFreq.labels.length" ref="symptomChartCanvas"></canvas>
          <p v-else class="text-sm text-gray-400">Симптомов нет</p>
        </div>
      </div>

      <div class="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-rose-100 dark:border-gray-800 p-4">
        <h2 class="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Фертильное окно</h2>
        <template v-if="store.fertileWindow">
          <p class="text-sm text-gray-600 dark:text-gray-400">
            {{ new Date(store.fertileWindow.start).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }) }}
            –
            {{ new Date(store.fertileWindow.end).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' }) }}
          </p>
          <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">Наиболее вероятные дни для зачатия</p>
        </template>
        <p v-else class="text-sm text-gray-400 dark:text-gray-500">Недостаточно данных</p>
      </div>
    </template>
  </div>
</template>
