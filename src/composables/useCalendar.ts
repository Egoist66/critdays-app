import { ref, computed } from 'vue'
import { useCycleStore } from '../stores/cycle'
import type { FlowLevel, DayLog } from '../types'

export interface CalendarDay {
  date: string
  day: number
  isToday: boolean
  log?: DayLog
  isPredicted: boolean
  isFertile: boolean
}

const monthNames = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
]

export const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

export function buildCalendarDays(year: number, month: number): CalendarDay[] {
  const store = useCycleStore()
  const days: CalendarDay[] = []
  const total = new Date(year, month, 0).getDate()
  const firstDay = new Date(year, month - 1, 1).getDay()
  const offset = firstDay === 0 ? 6 : firstDay - 1
  const monthStr = `${year}-${String(month).padStart(2, '0')}`
  const todayStr = new Date().toISOString().slice(0, 10)

  for (let i = 0; i < offset; i++) {
    days.push({ date: '', day: 0, isToday: false, isPredicted: false, isFertile: false })
  }

  for (let d = 1; d <= total; d++) {
    const date = `${monthStr}-${String(d).padStart(2, '0')}`
    const log = store.getLogForDate(date)

    let isPredicted = false
    let isFertile = false
    if (store.prediction && date >= store.prediction.start && date <= store.prediction.end) {
      isPredicted = true
    }
    if (store.fertileWindow && date >= store.fertileWindow.start && date <= store.fertileWindow.end) {
      isFertile = true
    }

    days.push({ date, day: d, isToday: date === todayStr, log, isPredicted, isFertile })
  }

  return days
}

export function getFlowIntensity(flow: FlowLevel): string {
  if (flow === 1) return 'bg-rose-200 dark:bg-rose-800/60'
  if (flow === 2) return 'bg-rose-400 dark:bg-rose-600'
  if (flow === 3) return 'bg-rose-600 dark:bg-rose-500'
  return ''
}

export function flowLabel(f: number): string {
  if (f === 1) return 'Слабые'
  if (f === 2) return 'Средние'
  if (f === 3) return 'Обильные'
  return ''
}

export function useCalendar() {
  const store = useCycleStore()

  const now = new Date()
  const currentYear = ref(now.getFullYear())
  const currentMonth = ref(now.getMonth() + 1)

  const monthLabel = computed(() =>
    `${monthNames[currentMonth.value - 1]} ${currentYear.value}`
  )

  const isCurrentMonth = computed(() => {
    const n = new Date()
    return currentYear.value === n.getFullYear() && currentMonth.value === n.getMonth() + 1
  })

  const daysUntilNext = computed(() => {
    if (!store.prediction) return null
    return Math.max(0, Math.ceil(
      (new Date(store.prediction.start).getTime() - Date.now()) / 86400000
    ))
  })

  const calendarDays = computed(() =>
    buildCalendarDays(currentYear.value, currentMonth.value)
  )

  function prevMonth() {
    if (currentMonth.value === 1) {
      currentMonth.value = 12
      currentYear.value--
    } else {
      currentMonth.value--
    }
  }

  function nextMonth() {
    if (currentMonth.value === 12) {
      currentMonth.value = 1
      currentYear.value++
    } else {
      currentMonth.value++
    }
  }

  return {
    currentYear,
    currentMonth,
    monthLabel,
    isCurrentMonth,
    daysUntilNext,
    calendarDays,
    prevMonth,
    nextMonth,
  }
}
