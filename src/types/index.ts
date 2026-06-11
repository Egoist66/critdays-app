export type FlowLevel = 0 | 1 | 2 | 3

export const FLOW_LABELS: Record<FlowLevel, string> = {
  0: 'Нет',
  1: 'Слабые',
  2: 'Средние',
  3: 'Обильные',
}

export const FLOW_COLORS: Record<FlowLevel, string> = {
  0: '',
  1: 'bg-rose-200',
  2: 'bg-rose-400',
  3: 'bg-rose-600',
}

export const SYMPTOMS = [
  'Боли внизу живота',
  'Головная боль',
  'Усталость',
  'Вздутие',
  'Болезненность груди',
  'Прыщи',
  'Боль в спине',
  'Тошнота',
  'Головокружение',
  'Перепады настроения',
  'Бессонница',
  'Тяга к еде',
] as const

export const MOODS = [
  { value: 1, label: '😢', name: 'Плохое' },
  { value: 2, label: '😟', name: 'Грустное' },
  { value: 3, label: '😐', name: 'Нормальное' },
  { value: 4, label: '🙂', name: 'Хорошее' },
  { value: 5, label: '😊', name: 'Отличное' },
]

export interface DayLog {
  date: string
  flow: FlowLevel
  symptoms: string[]
  mood: number
  notes: string
  temperature?: number
  createdAt?: string
}

export interface Cycle {
  id: string
  startDate: string
  endDate?: string
  days: DayLog[]
  createdAt?: string
  updatedAt?: string
}
