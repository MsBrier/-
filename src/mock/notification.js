/**
 * Mock notification handlers.
 */
import { getDb, persist, decodeToken } from './db.js'

function getUserIdFromToken(token) {
  const payload = decodeToken(token)
  return payload ? payload.sub : null
}

export function handleGetNotifications(token, params) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  let notifications = [...db.notifications]

  if (params.unreadOnly === 'true') {
    notifications = notifications.filter(n => !n.read)
  }

  notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  const page = parseInt(params.page) || 1
  const limit = parseInt(params.limit) || 50
  const start = (page - 1) * limit
  const paged = notifications.slice(start, start + limit)

  const unreadCount = db.notifications.filter(n => !n.read).length

  return {
    status: 200,
    data: { notifications: paged, unreadCount, total: notifications.length }
  }
}

export function handleMarkAsRead(token, notificationId) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  const notification = db.notifications.find(n => n.id === notificationId)
  if (!notification) return { status: 404, data: { code: 'NOT_FOUND', message: '通知不存在' } }

  notification.read = true
  persist()
  return { status: 200, data: { success: true } }
}

export function handleMarkAllRead(token) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  db.notifications.forEach(n => { n.read = true })
  persist()
  return { status: 200, data: { success: true } }
}

export function handleDeleteNotification(token, notificationId) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  const idx = db.notifications.findIndex(n => n.id === notificationId)
  if (idx === -1) return { status: 404, data: { code: 'NOT_FOUND', message: '通知不存在' } }

  db.notifications.splice(idx, 1)
  persist()
  return { status: 200, data: { success: true } }
}

export function handleGetUnreadCount(token) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  const count = db.notifications.filter(n => !n.read).length
  return { status: 200, data: { count } }
}
