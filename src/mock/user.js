/**
 * Mock user profile & data handlers.
 */
import { getDb, persist, decodeToken } from './db.js'

function getUserIdFromToken(token) {
  const payload = decodeToken(token)
  return payload ? payload.sub : null
}

export function handleGetProfile(token) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  const user = db.users.find(u => u.id === userId)
  if (!user) return { status: 404, data: { code: 'USER_NOT_FOUND', message: '用户不存在' } }

  const { password: _, ...safeUser } = user
  return { status: 200, data: { profile: safeUser } }
}

export function handleUpdateProfile(token, data) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  const user = db.users.find(u => u.id === userId)
  if (!user) return { status: 404, data: { code: 'USER_NOT_FOUND', message: '用户不存在' } }

  const allowed = ['nickname', 'avatar', 'bio', 'interests', 'activityTypes', 'personalityTags', 'schedule', 'contact']
  for (const key of allowed) {
    if (data[key] !== undefined) {
      user[key] = data[key]
    }
  }

  persist()
  const { password: _, ...safeUser } = user
  return { status: 200, data: { profile: safeUser } }
}

export function handleGetBuddies(token) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  const buddyIds = db.buddies[userId] || []
  const buddies = buddyIds.map(id => {
    const u = db.users.find(u => u.id === id)
    if (!u) return null
    const { password: _, ...safe } = u
    return safe
  }).filter(Boolean)

  return { status: 200, data: { buddies, total: buddies.length } }
}

export function handleGetMatchHistory(token) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  const requests = db.matchRequests.filter(r =>
    (r.fromUserId === userId || r.toUserId === userId) && r.status === 'accepted'
  )

  const matches = requests.map(r => {
    const otherId = r.fromUserId === userId ? r.toUserId : r.fromUserId
    const u = db.users.find(u => u.id === otherId)
    if (!u) return null
    return {
      userId: u.id,
      nickname: u.nickname,
      avatar: u.avatar,
      interests: u.interests,
      matchedAt: r.updatedAt,
      status: 'accepted'
    }
  }).filter(Boolean)

  return { status: 200, data: { matches } }
}

export function handleGetMyActivities(token, type) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  let activities
  if (type === 'created') {
    activities = db.activities.filter(a => a.createdBy.id === userId)
  } else if (type === 'joined') {
    activities = db.activities.filter(a =>
      a.participants.some(p => p.id === userId) && a.createdBy.id !== userId
    )
  } else {
    activities = db.activities.filter(a =>
      a.createdBy.id === userId || a.participants.some(p => p.id === userId)
    )
  }

  return { status: 200, data: { activities } }
}

export function handleUpdateSettings(token, data) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  // In mock, just echo the settings back
  return { status: 200, data: { settings: data } }
}
