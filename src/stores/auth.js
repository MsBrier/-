import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as apiLogin, register as apiRegister, refreshToken as apiRefresh } from '@/api/auth.js'
import { storage, session } from '@/utils/storage.js'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(null)
  const user = ref(null)
  const rememberMe = ref(false)

  const isAuthenticated = computed(() => !!token.value)

  const userId = computed(() => user.value?.id)

  function persistToken(tk) {
    token.value = tk
    if (rememberMe.value) {
      storage.set('token', tk)
      storage.set('rememberMe', true)
    } else {
      session.set('token', tk)
    }
  }

  function persistUser(u) {
    user.value = u
    if (rememberMe.value) {
      storage.set('user', u)
    } else {
      session.set('user', u)
    }
  }

  function setRememberMe(val) {
    rememberMe.value = val
    if (val) {
      storage.set('rememberMe', true)
      // Migrate from session to local
      const tk = session.get('token')
      const usr = session.get('user')
      if (tk) {
        storage.set('token', tk)
        session.remove('token')
      }
      if (usr) {
        storage.set('user', usr)
        session.remove('user')
      }
    } else {
      storage.remove('rememberMe')
    }
  }

  function checkAuth() {
    // Try localStorage first (remembered), then sessionStorage
    let tk = storage.get('token')
    let usr = storage.get('user')
    const remembered = storage.get('rememberMe')

    if (tk) {
      rememberMe.value = remembered === true
    } else {
      tk = session.get('token')
      usr = session.get('user')
      rememberMe.value = false
    }

    if (tk) {
      token.value = tk
      user.value = usr
      return true
    }
    return false
  }

  async function login(phoneOrEmail, password) {
    const result = await apiLogin({ phoneOrEmail, password })
    persistToken(result.token)
    persistUser(result.user)
    return result.user
  }

  async function register(data) {
    const result = await apiRegister(data)
    persistToken(result.token)
    persistUser(result.user)
    return result.user
  }

  async function refreshTokenAction() {
    try {
      const tk = token.value
      if (!tk) throw new Error('No token')
      const result = await apiRefresh(tk)
      persistToken(result.token)
      return result.token
    } catch {
      logout()
      throw new Error('Token refresh failed')
    }
  }

  function logout() {
    token.value = null
    user.value = null
    rememberMe.value = false
    storage.remove('token')
    storage.remove('user')
    storage.remove('rememberMe')
    session.remove('token')
    session.remove('user')
  }

  return {
    token,
    user,
    rememberMe,
    isAuthenticated,
    userId,
    setRememberMe,
    checkAuth,
    login,
    register,
    refreshTokenAction,
    logout,
    persistUser
  }
})
