<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()

const tabs = [
  { name: 'Calendar', path: '/calendar', label: 'Календарь', icon: '📅' },
  { name: 'Log', path: '/log', label: 'Запись', icon: '✏️' },
  { name: 'Stats', path: '/stats', label: 'Статистика', icon: '📊' },
  { name: 'History', path: '/history', label: 'История', icon: '📋' },
  { name: 'Help', path: '/help', label: 'Гайд', icon: '❓' },
]
</script>

<template>
  <nav
    class="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white/90 dark:bg-gray-900/90 backdrop-blur-lg border-t border-rose-200 dark:border-gray-700 safe-area-bottom z-50"
  >
    <div class="flex items-center justify-around h-16">
      <router-link
        v-for="tab in tabs"
        :key="tab.name"
        :to="tab.path"
        class="flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-colors"
        :class="route.path === tab.path ? 'text-rose-600 dark:text-rose-400' : 'text-gray-400 dark:text-gray-500'"
      >
        <span class="text-xl">{{ tab.icon }}</span>
        <span class="text-[10px] font-medium">{{ tab.label }}</span>
      </router-link>
    </div>
  </nav>
</template>

<style scoped>
.safe-area-bottom {
  padding-bottom: env(safe-area-inset-bottom, 0px);
}
</style>
