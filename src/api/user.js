import http from './request.js'

export function getProfile() {
  return http.get('/user/profile')
}

export function updateProfile(data) {
  return http.put('/user/profile', data)
}

export function getBuddies() {
  return http.get('/user/buddies')
}

export function getMatchHistory() {
  return http.get('/user/match-history')
}

export function getMyActivities(type) {
  return http.get('/user/activities', { params: { type } })
}

export function updateSettings(data) {
  return http.put('/user/settings', data)
}
