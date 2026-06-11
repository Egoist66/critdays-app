import { ref } from 'vue'
import { db, type User } from '../db'

const currentUser = ref<User | null>(null)

async function hashPassword(password: string): Promise<string> {
  const enc = new TextEncoder()
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(password))
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
}

function loadSession(): User | null {
  try {
    const raw = sessionStorage.getItem('critdays-user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function saveSession(user: User) {
  sessionStorage.setItem('critdays-user', JSON.stringify(user))
}

function clearSession() {
  sessionStorage.removeItem('critdays-user')
}

currentUser.value = loadSession()

export function useAuth() {

  async function register(username: string, password: string): Promise<string | null> {
    const existing = await db.users.where('username').equals(username).first()
    if (existing) return 'Пользователь с таким именем уже существует'

    const hash = await hashPassword(password)
    const id = await db.users.add({
      username,
      passwordHash: hash,
      createdAt: new Date().toISOString(),
    })
    const user: User = { id, username, passwordHash: hash, createdAt: new Date().toISOString() }
    currentUser.value = user
    saveSession(user)
    return null
  }

  async function login(username: string, password: string): Promise<string | null> {
    const user = await db.users.where('username').equals(username).first()
    if (!user) return 'Неверный логин или пароль'

    const hash = await hashPassword(password)
    if (user.passwordHash !== hash) return 'Неверный логин или пароль'

    currentUser.value = user
    saveSession(user)
    return null
  }

  function logout() {
    currentUser.value = null
    clearSession()
    window.location.reload()
  }

  return { currentUser, register, login, logout }
}
