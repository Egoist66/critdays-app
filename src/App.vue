<script setup lang="ts">
import { onMounted } from 'vue'
import { useRoute } from 'vue-router'
import BottomNav from './components/BottomNav.vue'
import { useToast } from './composables/useToast'
import { useCycleStore } from './stores/cycle'

const route = useRoute()
const store = useCycleStore()
const { toasts } = useToast()

const isAuthPage = () => route.name === 'Auth'

onMounted(() => {
  store.loadCyclesFromDB()
})
</script>

<template>
  <div class="flex flex-col min-h-dvh">
    <router-view v-slot="{ Component }">
      <transition name="slide" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
    <BottomNav v-if="!isAuthPage()" />

    <div class="fixed top-4 left-1/2 -translate-x-1/2 w-full max-w-[440px] px-4 z-[100] flex flex-col gap-2 pointer-events-none">
      <transition-group name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="pointer-events-auto px-4 py-3 rounded-xl shadow-lg text-sm font-medium backdrop-blur-md border animate-fade-slide"
          :class="{
            'bg-rose-600/95 text-white border-rose-500': toast.type === 'success',
            'bg-red-500/95 text-white border-red-400': toast.type === 'error',
            'bg-gray-800/95 dark:bg-gray-200/95 text-white dark:text-gray-800 border-gray-600 dark:border-gray-300': toast.type === 'info',
          }"
        >
          <span class="mr-1.5">
            {{ toast.type === 'success' ? '✓' : toast.type === 'error' ? '✕' : 'ℹ' }}
          </span>
          {{ toast.message }}
        </div>
      </transition-group>
    </div>
  </div>
</template>

<style>
.toast-enter-active {
  transition: all 0.3s ease-out;
}
.toast-leave-active {
  transition: all 0.2s ease-in;
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(-16px) scale(0.95);
}
.toast-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.95);
}
@keyframes fade-slide {
  from { opacity: 0; transform: translateY(-12px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
