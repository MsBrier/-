/**
 * Axios instance with token management and error handling.
 */
import axios from 'axios'
import { storage, session } from '@/utils/storage.js'
import { createMockAdapter } from '@/mock/index.js'

const http = axios.create({
  baseURL: '/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  },
  adapter: createMockAdapter()
})

// Track token refresh state
let isRefreshing = false
let refreshQueue = []

function getToken() {
  return storage.get('token') || session.get('token')
}

function getRememberMe() {
  return storage.get('rememberMe') === true
}

// Request interceptor — attach token
http.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — handle 401 and unwrap data
http.interceptors.response.use(
  (response) => {
    return response.data
  },
  async (error) => {
    const { config, response } = error

    // If no response (network error) or not 401, just reject
    if (!response || response.status !== 401) {
      const message = response?.data?.message || error.message || '网络错误，请稍后重试'
      return Promise.reject({
        code: response?.data?.code || 'NETWORK_ERROR',
        message,
        status: response?.status
      })
    }

    // Don't retry auth endpoints
    if (config.url?.includes('/auth/login') || config.url?.includes('/auth/register') || config.url?.includes('/auth/refresh')) {
      return Promise.reject({
        code: response.data?.code || 'AUTH_ERROR',
        message: response.data?.message || '认证失败',
        status: 401
      })
    }

    // Try to refresh token
    if (!isRefreshing) {
      isRefreshing = true

      try {
        const token = getToken()
        if (!token) throw new Error('No token')

        const result = await http.post('/auth/refresh', { token })
        const newToken = result.token

        // Persist new token
        if (getRememberMe()) {
          storage.set('token', newToken)
        } else {
          session.set('token', newToken)
        }

        // Retry queued requests
        refreshQueue.forEach(({ config: c, resolve }) => {
          c.headers.Authorization = `Bearer ${newToken}`
          resolve(http(c))
        })
        refreshQueue = []

        // Retry the original request
        config.headers.Authorization = `Bearer ${newToken}`
        return http(config)
      } catch (refreshError) {
        // Refresh failed — clear auth and redirect
        refreshQueue.forEach(({ reject }) => reject(refreshError))
        refreshQueue = []

        // Clear auth state (will be handled by router guard)
        storage.remove('token')
        storage.remove('user')
        storage.remove('rememberMe')
        session.remove('token')
        session.remove('user')

        // Redirect to login
        const currentPath = window.location.hash?.replace('#', '') || window.location.pathname
        if (!currentPath.includes('/login')) {
          window.location.hash = `#/login?redirect=${encodeURIComponent(currentPath)}`
        }

        return Promise.reject({
          code: 'TOKEN_EXPIRED',
          message: '登录已过期，请重新登录',
          status: 401
        })
      } finally {
        isRefreshing = false
      }
    }

    // Already refreshing — queue this request
    return new Promise((resolve, reject) => {
      refreshQueue.push({ config, resolve, reject })
    })
  }
)

export default http
