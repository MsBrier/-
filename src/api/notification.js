import http from './request.js'

export function getNotifications(params) {
  return http.get('/notifications', { params })
}

export function getUnreadCount() {
  return http.get('/notifications/unread-count')
}

export function markAsRead(id) {
  return http.put(`/notifications/${id}/read`)
}

export function markAllRead() {
  return http.put('/notifications/read-all')
}

export function deleteNotification(id) {
  return http.delete(`/notifications/${id}`)
}
