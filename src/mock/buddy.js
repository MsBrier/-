/**
 * Mock buddy handlers.
 */
import { getDb, persist, decodeToken } from './db.js'

function getUserIdFromToken(token) {
  const payload = decodeToken(token)
  return payload ? payload.sub : null
}

export function handleGetBuddies(token, params) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  const buddyIds = db.buddies[userId] || []
  const myRequestIds = db.matchRequests
    .filter(r => r.fromUserId === userId && r.status === 'pending')
    .map(r => r.toUserId)

  // Exclude self, current buddies, and already-requested users
  const excludeIds = new Set([userId, ...buddyIds, ...myRequestIds])

  let users = db.users.filter(u => !excludeIds.has(u.id))

  // Filter by category (activity type)
  if (params.category) {
    users = users.filter(u => u.activityTypes && u.activityTypes.includes(params.category))
  }

  // Filter by keyword
  if (params.keyword) {
    const kw = params.keyword.toLowerCase()
    users = users.filter(u =>
      u.nickname.toLowerCase().includes(kw) ||
      (u.interests || []).some(i => i.toLowerCase().includes(kw)) ||
      (u.bio || '').toLowerCase().includes(kw)
    )
  }

  const { password: _, ...safe } = {}
  const buddies = users.map(u => {
    const { password: __, ...safeU } = u
    return safeU
  })

  const page = parseInt(params.page) || 1
  const limit = parseInt(params.limit) || 20
  const start = (page - 1) * limit
  const paged = buddies.slice(start, start + limit)

  const categories = [...new Set(db.users.flatMap(u => u.activityTypes || []))]

  return {
    status: 200,
    data: {
      buddies: paged,
      total: buddies.length,
      categories,
      page,
      limit
    }
  }
}

export function handleGetBuddyDetail(token, buddyId) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  const user = db.users.find(u => u.id === buddyId)
  if (!user) return { status: 404, data: { code: 'NOT_FOUND', message: '用户不存在' } }

  const { password: _, ...safe } = user
  const isBuddy = (db.buddies[userId] || []).includes(buddyId)
  const hasPendingRequest = db.matchRequests.some(r =>
    r.fromUserId === userId && r.toUserId === buddyId && r.status === 'pending'
  )

  return {
    status: 200,
    data: {
      buddy: safe,
      isBuddy,
      hasPendingRequest
    }
  }
}

export function handleSendBuddyRequest(token, buddyId) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()

  // Reuse match request logic: a buddy request is essentially a match request
  const existing = db.matchRequests.find(r =>
    ((r.fromUserId === userId && r.toUserId === buddyId) ||
      (r.fromUserId === buddyId && r.toUserId === userId)) &&
    (r.status === 'pending' || r.status === 'accepted')
  )
  if (existing) {
    return { status: 409, data: { code: 'REQUEST_EXISTS', message: '已经发送过请求或已是搭子' } }
  }

  const request = {
    id: `br${Date.now()}`,
    fromUserId: userId,
    toUserId: buddyId,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }

  db.matchRequests.push(request)

  // Create buddy request notification
  const fromUser = db.users.find(u => u.id === userId)
  db.notifications.unshift({
    id: `n${Date.now()}`,
    type: 'buddy_request',
    title: '新的搭子请求',
    content: `${fromUser?.nickname || '未知用户'} 想成为你的搭子`,
    read: false,
    relatedId: userId,
    createdAt: new Date().toISOString()
  })

  persist()
  return { status: 201, data: { requestId: request.id, status: 'pending' } }
}

export function handleRespondToBuddyRequest(token, requestId, data) {
  // Same as match request response
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  const request = db.matchRequests.find(r => r.id === requestId)
  if (!request) return { status: 404, data: { code: 'NOT_FOUND', message: '请求不存在' } }
  if (request.toUserId !== userId) {
    return { status: 403, data: { code: 'FORBIDDEN', message: '无权操作' } }
  }

  const { accept } = data || {}
  request.status = accept ? 'accepted' : 'declined'
  request.updatedAt = new Date().toISOString()

  if (accept) {
    if (!db.buddies[userId]) db.buddies[userId] = []
    if (!db.buddies[request.fromUserId]) db.buddies[request.fromUserId] = []
    if (!db.buddies[userId].includes(request.fromUserId)) db.buddies[userId].push(request.fromUserId)
    if (!db.buddies[request.fromUserId].includes(userId)) db.buddies[request.fromUserId].push(userId)
  }

  persist()
  return { status: 200, data: { status: request.status } }
}
