import http from './request.js'

export function submitPreferences(data) {
  return http.post('/match/preferences', data)
}

export function getCandidates() {
  return http.get('/match/candidates')
}

export function sendMatchRequest(toUserId) {
  return http.post('/match/request', { toUserId })
}

export function respondToMatch(requestId, accept) {
  return http.put(`/match/request/${requestId}`, { accept })
}
