import http from './request.js'

export function sendCode(data) {
  return http.post('/auth/send-code', data)
}

export function register(data) {
  return http.post('/auth/register', data)
}

export function login(data) {
  return http.post('/auth/login', data)
}

export function refreshToken(token) {
  return http.post('/auth/refresh', { token })
}
