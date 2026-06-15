/**
 * Mock backend — Axios adapter interceptor.
 * Routes requests by method+URL to mock handlers with realistic delays.
 */
import { handleSendCode, handleRegister, handleLogin, handleRefresh } from './auth.js'
import { handleGetProfile, handleUpdateProfile, handleGetBuddies, handleGetMatchHistory, handleGetMyActivities, handleUpdateSettings } from './user.js'
import { handleSubmitPreferences, handleGetCandidates, handleSendMatchRequest, handleRespondToMatch } from './match.js'
import { handleGetBuddies as handleSquareBuddies, handleGetBuddyDetail, handleSendBuddyRequest, handleRespondToBuddyRequest } from './buddy.js'
import { handleGetActivities, handleGetActivityDetail, handleCreateActivity, handleJoinActivity, handleLeaveActivity } from './activity.js'
import { handleGetNotifications, handleMarkAsRead, handleMarkAllRead, handleDeleteNotification, handleGetUnreadCount } from './notification.js'

const BASE = '/api/v1'

// Simulate network latency
function delay() {
  const ms = 200 + Math.random() * 500
  return new Promise(resolve => setTimeout(resolve, ms))
}

function extractToken(config) {
  const auth = config.headers?.Authorization || config.headers?.authorization || ''
  return auth.replace('Bearer ', '')
}

function parseQuery(url) {
  const query = {}
  const idx = url.indexOf('?')
  if (idx === -1) return { path: url, query }
  const searchParams = new URLSearchParams(url.slice(idx + 1))
  for (const [k, v] of searchParams) {
    query[k] = v
  }
  return { path: url.slice(0, idx), query }
}

// --- Route definitions ---
const routes = []

function addRoute(method, pattern, handler) {
  // pattern: '/auth/login' => regex that matches '/api/v1/auth/login'
  const regex = new RegExp(`^${BASE}${pattern.replace(/:\w+/g, '([^/]+)')}$`)
  routes.push({ method: method.toUpperCase(), regex, handler, pattern })
}

// Auth routes
addRoute('POST', '/auth/send-code', (config) => handleSendCode(config.data))
addRoute('POST', '/auth/register', (config) => handleRegister(config.data))
addRoute('POST', '/auth/login', (config) => handleLogin(config.data))
addRoute('POST', '/auth/refresh', (config) => handleRefresh(config.data))

// User routes
addRoute('GET', '/user/profile', (config) => handleGetProfile(extractToken(config)))
addRoute('PUT', '/user/profile', (config) => handleUpdateProfile(extractToken(config), config.data))
addRoute('GET', '/user/buddies', (config) => handleGetBuddies(extractToken(config)))
addRoute('GET', '/user/match-history', (config) => handleGetMatchHistory(extractToken(config)))
addRoute('GET', '/user/activities', (config) => {
  const { query } = parseQuery(config.url)
  return handleGetMyActivities(extractToken(config), query.type)
})
addRoute('PUT', '/user/settings', (config) => handleUpdateSettings(extractToken(config), config.data))

// Match routes
addRoute('POST', '/match/preferences', (config) => handleSubmitPreferences(extractToken(config), config.data))
addRoute('GET', '/match/candidates', (config) => handleGetCandidates(extractToken(config)))
addRoute('POST', '/match/request', (config) => handleSendMatchRequest(extractToken(config), config.data))
addRoute('PUT', '/match/request/:id', (config, params) => handleRespondToMatch(extractToken(config), params[0], config.data))

// Buddy routes
addRoute('GET', '/buddies', (config) => {
  const { query } = parseQuery(config.url)
  return handleSquareBuddies(extractToken(config), query)
})
addRoute('GET', '/buddies/:id', (config, params) => handleGetBuddyDetail(extractToken(config), params[0]))
addRoute('POST', '/buddies/:id/request', (config, params) => handleSendBuddyRequest(extractToken(config), params[0]))
addRoute('PUT', '/buddies/request/:id', (config, params) => handleRespondToBuddyRequest(extractToken(config), params[0], config.data))

// Activity routes
addRoute('GET', '/activities', (config) => {
  const { query } = parseQuery(config.url)
  return handleGetActivities(extractToken(config), query)
})
addRoute('GET', '/activities/:id', (config, params) => handleGetActivityDetail(extractToken(config), params[0]))
addRoute('POST', '/activities', (config) => handleCreateActivity(extractToken(config), config.data))
addRoute('POST', '/activities/:id/join', (config, params) => handleJoinActivity(extractToken(config), params[0]))
addRoute('DELETE', '/activities/:id/leave', (config, params) => handleLeaveActivity(extractToken(config), params[0]))

// Notification routes
addRoute('GET', '/notifications/unread-count', (config) => handleGetUnreadCount(extractToken(config)))
addRoute('GET', '/notifications', (config) => {
  const { query } = parseQuery(config.url)
  return handleGetNotifications(extractToken(config), query)
})
addRoute('PUT', '/notifications/read-all', (config) => handleMarkAllRead(extractToken(config)))
addRoute('PUT', '/notifications/:id/read', (config, params) => handleMarkAsRead(extractToken(config), params[0]))
addRoute('DELETE', '/notifications/:id', (config, params) => handleDeleteNotification(extractToken(config), params[0]))

function findRoute(method, url) {
  const { path } = parseQuery(url)
  for (const route of routes) {
    if (route.method !== method.toUpperCase()) continue
    const match = path.match(route.regex)
    if (match) {
      return { handler: route.handler, params: match.slice(1) }
    }
  }
  return null
}

// --- Error helper ---
function createAxiosError(message, config, status, data) {
  const error = new Error(message)
  error.config = config
  error.response = {
    status,
    statusText: status === 401 ? 'Unauthorized' : status === 404 ? 'Not Found' : 'Error',
    headers: {},
    data,
    config
  }
  error.isAxiosError = true
  return error
}

/**
 * Create a mock adapter function for use as an Axios adapter.
 * Called once at app startup when creating the http instance.
 */
export function createMockAdapter() {
  console.log('[Mock] Adapter created — all /api/v1 requests are mocked')

  return async (config) => {
    const url = config.url || ''
    const baseURL = config.baseURL || ''

    // Build the full path for route matching
    const fullUrl = url.startsWith('http') ? url : (baseURL + url)

    if (!fullUrl.includes('/api/v1')) {
      return Promise.reject(createAxiosError(
        `Mock: Non-API request: ${fullUrl}`,
        config,
        502,
        { code: 'BAD_GATEWAY', message: 'Mock only handles /api/v1 requests' }
      ))
    }

    await delay()

    const pathOnly = fullUrl.replace(/^https?:\/\/[^/]+/, '')
    const route = findRoute(config.method?.toUpperCase() || 'GET', pathOnly)

    if (!route) {
      return Promise.reject(createAxiosError(
        `Mock route not found: ${config.method} ${pathOnly}`,
        config,
        404,
        { code: 'NOT_FOUND', message: `Mock route not found: ${config.method} ${pathOnly}` }
      ))
    }

    try {
      // Parse data: Axios transformRequest JSON-stringifies it before adapter runs
      const parsedConfig = { ...config }
      if (typeof config.data === 'string' && config.data) {
        try {
          parsedConfig.data = JSON.parse(config.data)
        } catch { /* not JSON, keep as-is */ }
      }
      const result = route.handler(parsedConfig, route.params)
      const status = result?.status || 200

      if (status >= 400) {
        return Promise.reject(createAxiosError(
          result?.data?.message || 'Request failed',
          config,
          status,
          result?.data || { code: 'ERROR', message: 'Unknown error' }
        ))
      }

      return {
        status,
        statusText: status === 200 ? 'OK' : status === 201 ? 'Created' : 'Success',
        headers: { 'content-type': 'application/json' },
        data: result?.data,
        config
      }
    } catch (err) {
      return Promise.reject(createAxiosError(
        err.message,
        config,
        500,
        { code: 'INTERNAL_ERROR', message: err.message }
      ))
    }
  }
}
