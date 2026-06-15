import http from './request.js'

export function getSquareBuddies(params) {
  return http.get('/buddies', { params })
}

export function getBuddyDetail(id) {
  return http.get(`/buddies/${id}`)
}

export function sendBuddyRequest(id) {
  return http.post(`/buddies/${id}/request`)
}

export function respondToBuddyRequest(requestId, accept) {
  return http.put(`/buddies/request/${requestId}`, { accept })
}
