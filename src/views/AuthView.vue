<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { register, login } = useAuth()

const isLogin = ref(true)
const username = ref('')
const password = ref('')
const confirm = ref('')
const error = ref('')
const loading = ref(false)

function toggleMode() {
  isLogin.value = !isLogin.value
  error.value = ''
  confirm.value = ''
}

async function submit() {
  error.value = ''
  const u = username.value.trim()
  const p = password.value.trim()

  if (!u || !p) {
    error.value = 'Заполните все поля'
    return
  }
  if (!isLogin.value && p !== confirm.value.trim()) {
    error.value = 'Пароли не совпадают'
    return
  }
  if (!isLogin.value && p.length < 4) {
    error.value = 'Пароль должен быть минимум 4 символа'
    return
  }

  loading.value = true
  try {
    const err = isLogin.value ? await login(u, p) : await register(u, p)
    if (err) {
      error.value = err
    } else {
      router.push('/calendar')
    }
  } catch {
    error.value = 'Ошибка соединения с базой данных'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-dvh flex flex-col items-center justify-center bg-gradient-to-b from-rose-50 via-white to-pink-50 dark:from-gray-950 dark:via-gray-900 dark:to-rose-950/20 px-6">
    <div class="w-full max-w-sm">
      <div class="text-center mb-8">
        <div class="w-16 h-16 mx-auto mb-4 bg-rose-100 dark:bg-rose-900/40 rounded-2xl flex items-center justify-center shadow-lg shadow-rose-200/50 dark:shadow-rose-900/20">
          <span class="text-3xl">🌸</span>
        </div>
        <h1 class="text-2xl font-bold text-gray-800 dark:text-gray-100">CritDays</h1>
        <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">Трекер менструального цикла</p>
      </div>

      <div class="bg-white dark:bg-gray-900 rounded-3xl shadow-xl border border-rose-100 dark:border-gray-800 p-6">
        <h2 class="text-sm font-bold text-gray-800 dark:text-gray-200 text-center mb-5">
          {{ isLogin ? 'Вход' : 'Регистрация' }}
        </h2>

        <form @submit.prevent="submit" class="space-y-3.5">
          <div>
            <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Имя пользователя</label>
            <input
              v-model="username"
              placeholder="Введите имя"
              required
              minlength="1"
              class="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-800 dark:text-gray-200 outline-none focus:border-rose-400 dark:focus:border-rose-500 focus:bg-white dark:focus:bg-gray-800 transition-all"
            />
          </div>

          <div>
            <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Пароль</label>
            <input
              v-model="password"
              type="password"
              placeholder="········"
              required
              class="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-800 dark:text-gray-200 outline-none focus:border-rose-400 dark:focus:border-rose-500 focus:bg-white dark:focus:bg-gray-800 transition-all"
            />
          </div>

          <div v-if="!isLogin">
            <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Подтвердите пароль</label>
            <input
              v-model="confirm"
              type="password"
              placeholder="········"
              required
              class="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-800 dark:text-gray-200 outline-none focus:border-rose-400 dark:focus:border-rose-500 focus:bg-white dark:focus:bg-gray-800 transition-all"
            />
          </div>

          <p v-if="error" class="text-xs text-red-500 dark:text-red-400 text-center font-medium">{{ error }}</p>

          <button
            type="submit"
            :disabled="loading"
            class="w-full py-2.5 bg-rose-600 text-white text-sm font-bold rounded-xl active:bg-rose-700 active:scale-[0.98] transition-all shadow-lg shadow-rose-600/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span v-if="loading" class="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            <span v-else>{{ isLogin ? 'Войти' : 'Создать аккаунт' }}</span>
          </button>
        </form>

        <div class="mt-5 text-center">
          <button
            class="text-xs text-rose-500 dark:text-rose-400 font-medium active:opacity-70 transition-opacity"
            @click="toggleMode"
          >
            {{ isLogin ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
