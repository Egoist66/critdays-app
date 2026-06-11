import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', redirect: '/calendar' },
  {
    path: '/auth',
    name: 'Auth',
    component: () => import('../views/AuthView.vue'),
  },
  {
    path: '/calendar',
    name: 'Calendar',
    component: () => import('../views/CalendarView.vue'),
  },
  {
    path: '/log',
    name: 'Log',
    component: () => import('../views/LogView.vue'),
  },
  {
    path: '/stats',
    name: 'Stats',
    component: () => import('../views/StatsView.vue'),
  },
  {
    path: '/history',
    name: 'History',
    component: () => import('../views/HistoryView.vue'),
  },
  {
    path: '/help',
    name: 'Help',
    component: () => import('../views/HelpView.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

function getSessionUser() {
  try {
    const raw = sessionStorage.getItem('critdays-user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

router.beforeEach((to) => {
  const user = getSessionUser()
  if (to.name !== 'Auth' && !user) {
    return { name: 'Auth' }
  }
  if (to.name === 'Auth' && user) {
    return { name: 'Calendar' }
  }
})

export default router
