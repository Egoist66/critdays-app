import { ref, computed, watch } from 'vue'
import { useCycleStore } from '../stores/cycle'
import type { FlowLevel } from '../types'

export function useDayLog() {
  const store = useCycleStore()

  const todayStr = new Date().toISOString().slice(0, 10)
  const dateStr = ref(todayStr)
  const flow = ref<FlowLevel>(1)
  const symptoms = ref<string[]>([])
  const mood = ref(3)
  const notes = ref('')
  const saved = ref(false)

  const dateLabel = computed(() => {
    const d = new Date(dateStr.value + 'T12:00:00')
    return d.toLocaleDateString('ru-RU', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    })
  })

  function loadDate(date: string) {
    const log = store.getLogForDate(date)
    if (log) {
      flow.value = log.flow
      symptoms.value = [...log.symptoms]
      mood.value = log.mood
      notes.value = log.notes
    } else {
      flow.value = 1
      symptoms.value = []
      mood.value = 3
      notes.value = ''
    }
    saved.value = false
  }

  watch(dateStr, loadDate, { immediate: true })

  function save() {
    store.logDay(dateStr.value, flow.value, symptoms.value, mood.value, notes.value)
    saved.value = true
    setTimeout(() => { saved.value = false }, 2000)
  }

  return {
    dateStr,
    flow,
    symptoms,
    mood,
    notes,
    saved,
    dateLabel,
    loadDate,
    save,
  }
}
