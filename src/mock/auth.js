/**
 * Mock auth handlers: login, register, send-code, refresh.
 */
import { getDb, persist, generateToken, decodeToken } from './db.js'

const VERIFICATION_CODE = '1234'

export function handleSendCode(data) {
  const { phone, email } = data || {}
  if (!phone && !email) {
    return { status: 400, data: { code: 'INVALID_INPUT', message: '请提供手机号或邮箱' } }
  }
  // In mock, always succeed. Store the code in memory (always "1234").
  console.log(`[Mock] Verification code sent to ${phone || email}: ${VERIFICATION_CODE}`)
  return { status: 200, data: { success: true, message: '验证码已发送' } }
}

export function handleRegister(data) {
  const { phone, email, password, code } = data || {}

  if (!phone && !email) {
    return { status: 400, data: { code: 'INVALID_INPUT', message: '请提供手机号或邮箱' } }
  }
  if (!password || password.length < 6) {
    return { status: 400, data: { code: 'WEAK_PASSWORD', message: '密码长度不能少于6位' } }
  }
  if (code !== VERIFICATION_CODE) {
    return { status: 400, data: { code: 'INVALID_CODE', message: '验证码不正确' } }
  }

  const db = getDb()
  const identifier = phone || email

  // Check duplicate
  const exists = db.users.find(u => u.phone === identifier || u.email === identifier)
  if (exists) {
    return { status: 409, data: { code: 'USER_EXISTS', message: '该账号已注册' } }
  }

  // Create new user
  const newUser = {
    id: `u${Date.now()}`,
    nickname: `用户${String(db.users.length + 1).padStart(4, '0')}`,
    avatar: '😊',
    bio: '这个人很懒，什么都没写~',
    phone: phone || '',
    email: email || '',
    password, // plain text in mock (NEVER in production!)
    interests: [],
    activityTypes: [],
    personalityTags: [],
    schedule: '',
    contact: '',
    createdAt: new Date().toISOString()
  }

  db.users.push(newUser)
  db.currentUserId = newUser.id
  db.buddies[newUser.id] = []
  persist()

  const token = generateToken(newUser.id)
  const { password: _, ...safeUser } = newUser

  return {
    status: 201,
    data: { token, user: safeUser }
  }
}

export function handleLogin(data) {
  const { phoneOrEmail, password, rememberMe } = data || {}

  if (!phoneOrEmail || !password) {
    return { status: 400, data: { code: 'INVALID_INPUT', message: '请输入账号和密码' } }
  }

  const db = getDb()
  const user = db.users.find(u =>
    (u.phone === phoneOrEmail || u.email === phoneOrEmail) && u.password === password
  )

  if (!user) {
    return { status: 401, data: { code: 'INVALID_CREDENTIALS', message: '账号或密码不正确' } }
  }

  db.currentUserId = user.id
  if (!db.buddies[user.id]) {
    db.buddies[user.id] = []
  }
  persist()

  const token = generateToken(user.id)
  const { password: _, ...safeUser } = user

  return {
    status: 200,
    data: { token, user: safeUser }
  }
}

export function handleRefresh(data) {
  const { token } = data || {}
  if (!token) {
    return { status: 400, data: { code: 'NO_TOKEN', message: '缺少token' } }
  }

  const payload = decodeToken(token)
  if (!payload) {
    // In mock, allow refresh even with expired token to keep UX smooth
    // Just check if token structure matches a known user
    try {
      const parts = token.split('.')
      const p = JSON.parse(atob(parts[1]))
      return {
        status: 200,
        data: { token: generateToken(p.sub) }
      }
    } catch {
      return { status: 401, data: { code: 'INVALID_TOKEN', message: 'token无效，请重新登录' } }
    }
  }

  return {
    status: 200,
    data: { token: generateToken(payload.sub) }
  }
}

export function handleGetCurrentUser(token) {
  const payload = decodeToken(token)
  if (!payload) {
    return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录或token已过期' } }
  }

  const db = getDb()
  const user = db.users.find(u => u.id === payload.sub)
  if (!user) {
    return { status: 404, data: { code: 'USER_NOT_FOUND', message: '用户不存在' } }
  }

  const { password: _, ...safeUser } = user
  return { status: 200, data: { user: safeUser } }
}
