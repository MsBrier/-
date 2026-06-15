import http from './request.js'

export function getActivities(params) {
  return http.get('/activities', { params })
}

export function getActivityDetail(id) {
  return http.get(`/activities/${id}`)
}

export function createActivity(data) {
  return http.post('/activities', data)
}

export function joinActivity(id) {
  return http.post(`/activities/${id}/join`)
}

export function leaveActivity(id) {
  return http.delete(`/activities/${id}/leave`)
}
