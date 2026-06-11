<script setup lang="ts">
import { computed } from 'vue'
import { buildCalendarDays, getFlowIntensity, weekDays } from '../composables/useCalendar'

const props = defineProps<{
  year: number
  month: number
}>()

const emit = defineEmits<{
  select: [date: string]
}>()

const calendarDays = computed(() => buildCalendarDays(props.year, props.month))
</script>

<template>
  <div>
    <div class="grid grid-cols-7 mb-1">
      <div
        v-for="wd in weekDays"
        :key="wd"
        class="text-center text-[11px] font-semibold text-gray-400 dark:text-gray-500 py-1"
      >
        {{ wd }}
      </div>
    </div>
    <div class="grid grid-cols-7 gap-[2px]">
      <div
        v-for="(day, idx) in calendarDays"
        :key="idx"
        class="aspect-square flex flex-col items-center justify-center rounded-lg relative cursor-pointer active:scale-95 transition-transform"
        :class="[
          day.date ? 'hover:bg-rose-100 dark:hover:bg-gray-800' : '',
          day.isToday ? 'ring-2 ring-rose-400 dark:ring-rose-500' : '',
        ]"
        @click="day.date && emit('select', day.date)"
      >
        <template v-if="day.date">
          <span
            class="text-sm font-medium z-10"
            :class="day.isToday ? 'text-rose-700 dark:text-rose-300' : day.log?.flow ? 'text-white' : 'text-gray-700 dark:text-gray-300'"
          >
            {{ day.day }}
          </span>

          <div class="absolute inset-0 rounded-lg" :class="getFlowIntensity(day.log?.flow ?? 0)"></div>

          <div
            v-if="day.isPredicted && !day.log?.flow"
            class="absolute -bottom-0.5 w-1.5 h-1.5 rounded-full bg-rose-300 dark:bg-rose-700"
          ></div>

          <div
            v-if="day.isFertile && !day.log?.flow && !day.isPredicted"
            class="absolute -bottom-0.5 w-1.5 h-1.5 rounded-full bg-green-400 dark:bg-green-600"
          ></div>

          <div
            v-if="day.log?.symptoms && day.log.symptoms.length > 0"
            class="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-400"
          ></div>
        </template>
      </div>
    </div>
  </div>
</template>
