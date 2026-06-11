import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Cycle, DayLog, FlowLevel } from '../types'
import { db, type CycleRecord } from '../db'

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

function today(): string {
  return new Date().toISOString().slice(0, 10)
}

function nowISO(): string {
  return new Date().toISOString()
}

function daysBetween(a: string, b: string): number {
  const d1 = new Date(a).getTime()
  const d2 = new Date(b).getTime()
  return Math.round((d2 - d1) / 86400000)
}

function addDays(date: string, days: number): string {
  const d = new Date(date)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

function getUserId(): number | null {
  try {
    const raw = sessionStorage.getItem('critdays-user')
    return raw ? JSON.parse(raw).id : null
  } catch {
    return null
  }
}

export const useCycleStore = defineStore('cycle', () => {
  const cycles = ref<Cycle[]>([])
  const ready = ref(false)

  async function loadCyclesFromDB() {
    const userId = getUserId()
    if (!userId) return
    const records = await db.cycles.where('userId').equals(userId).toArray()
    cycles.value = records.map(r => ({
      ...r,
      days: JSON.parse(r.days),
    }))
    ready.value = true
  }

  async function saveToDB() {
    const userId = getUserId()
    if (!userId) return
    for (const cycle of cycles.value) {
      const record: CycleRecord = {
        id: cycle.id,
        userId,
        startDate: cycle.startDate,
        endDate: cycle.endDate,
        days: JSON.stringify(cycle.days),
        createdAt: cycle.createdAt || nowISO(),
        updatedAt: cycle.updatedAt,
      }
      await db.cycles.put(record)
    }
  }

  const sortedCycles = computed(() =>
    [...cycles.value].sort((a, b) => b.startDate.localeCompare(a.startDate))
  )

  const activeCycle = computed(() =>
    cycles.value.find(c => !c.endDate)
  )

  const isPeriodActive = computed(() => !!activeCycle.value)

  const lastCycle = computed(() =>
    sortedCycles.value.find(c => c.endDate) ?? null
  )

  const averageCycleLength = computed(() => {
    const completed = sortedCycles.value.filter(c => c.endDate)
    if (completed.length < 2) return 28
    let total = 0
    for (let i = 0; i < completed.length - 1; i++) {
      total += daysBetween(completed[i + 1].startDate, completed[i].startDate)
    }
    return Math.round(total / (completed.length - 1))
  })

  const averagePeriodLength = computed(() => {
    const completed = sortedCycles.value.filter(c => c.endDate)
    if (completed.length === 0) return 5
    const total = completed.reduce((sum, c) => {
      return sum + daysBetween(c.startDate, c.endDate!) + 1
    }, 0)
    return Math.round(total / completed.length)
  })

  const prediction = computed(() => {
    const last = cycles.value.find(c => c.endDate)
    if (!last) return null
    const predicted = addDays(last.startDate, averageCycleLength.value)
    return {
      start: predicted,
      end: addDays(predicted, averagePeriodLength.value - 1),
    }
  })

  const fertileWindow = computed(() => {
    if (!prediction.value) return null
    const ov = addDays(prediction.value.start, -14)
    return {
      start: addDays(ov, -5),
      end: addDays(ov, 1),
    }
  })

  const cycleHistory = computed(() => sortedCycles.value)

  const getLogForDate = computed(() => (date: string): DayLog | undefined => {
    for (const cycle of cycles.value) {
      const day = cycle.days.find(d => d.date === date)
      if (day) return day
    }
    return undefined
  })

  const stats = computed(() => {
    const completed = cycles.value.filter(c => c.endDate)
    if (completed.length === 0) {
      return { totalCycles: 0, avgCycle: 28, avgPeriod: 5, shortest: 0, longest: 0 }
    }
    const lengths = completed
      .map(c => daysBetween(c.startDate, c.endDate!) + 1)
      .filter(l => l > 0)
    return {
      totalCycles: completed.length,
      avgCycle: averageCycleLength.value,
      avgPeriod: averagePeriodLength.value,
      shortest: lengths.length ? Math.min(...lengths) : 0,
      longest: lengths.length ? Math.max(...lengths) : 0,
    }
  })

  function startPeriod(date: string = today()) {
    if (activeCycle.value) return
    const cycle: Cycle = {
      id: generateId(),
      startDate: date,
      days: [],
      createdAt: nowISO(),
    }
    cycle.days.push({ date, flow: 1, symptoms: [], mood: 3, notes: '', createdAt: nowISO() })
    cycles.value.push(cycle)
    saveToDB()
  }

  function endPeriod(date: string = today()) {
    const cycle = activeCycle.value
    if (!cycle) return
    cycle.endDate = date
    cycle.updatedAt = nowISO()
    saveToDB()
  }

  function logDay(date: string, flow: FlowLevel, symptoms: string[], mood: number, notes: string) {
    let cycle = activeCycle.value
    if (!cycle) {
      cycle = {
        id: generateId(),
        startDate: date,
        days: [],
      }
      cycles.value.push(cycle)
    }
    const idx = cycle.days.findIndex(d => d.date === date)
    if (idx >= 0) {
      cycle.days[idx] = { ...cycle.days[idx], date, flow, symptoms, mood, notes }
    } else {
      cycle.days.push({ date, flow, symptoms, mood, notes, createdAt: nowISO() })
    }
    cycle.updatedAt = nowISO()
    saveToDB()
  }

  async function clearAllData() {
    const userId = getUserId()
    if (!userId) return
    cycles.value = []
    await db.cycles.where('userId').equals(userId).delete()
  }

  function getDaysInRange(start: string, end: string): DayLog[] {
    const result: DayLog[] = []
    for (const cycle of cycles.value) {
      for (const day of cycle.days) {
        if (day.date >= start && day.date <= end) {
          result.push(day)
        }
      }
    }
    return result
  }

  return {
    cycles,
    ready,
    sortedCycles,
    activeCycle,
    isPeriodActive,
    lastCycle,
    averageCycleLength,
    averagePeriodLength,
    prediction,
    fertileWindow,
    cycleHistory,
    getLogForDate,
    stats,
    startPeriod,
    endPeriod,
    logDay,
    getDaysInRange,
    clearAllData,
    loadCyclesFromDB,
  }
})
