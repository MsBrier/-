/**
 * Mock activity handlers.
 */
import { getDb, persist, decodeToken } from './db.js'

function getUserIdFromToken(token) {
  const payload = decodeToken(token)
  return payload ? payload.sub : null
}

export function handleGetActivities(token, params) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  let activities = [...db.activities]

  if (params.status && params.status !== 'all') {
    activities = activities.filter(a => a.status === params.status)
  }
  if (params.tag) {
    activities = activities.filter(a => a.tags && a.tags.includes(params.tag))
  }

  // Sort by time descending
  activities.sort((a, b) => new Date(a.time) - new Date(b.time))

  const page = parseInt(params.page) || 1
  const limit = parseInt(params.limit) || 20
  const start = (page - 1) * limit
  const paged = activities.slice(start, start + limit)

  return {
    status: 200,
    data: { activities: paged, total: activities.length, page, limit }
  }
}

export function handleGetActivityDetail(token, activityId) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  const activity = db.activities.find(a => a.id === activityId)
  if (!activity) return { status: 404, data: { code: 'NOT_FOUND', message: '活动不存在' } }

  const isJoined = activity.participants.some(p => p.id === userId)

  return {
    status: 200,
    data: { activity: { ...activity, isJoined } }
  }
}

export function handleCreateActivity(token, data) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  const user = db.users.find(u => u.id === userId)
  if (!user) return { status: 404, data: { code: 'USER_NOT_FOUND', message: '用户不存在' } }

  const { title, description, time, location, maxParticipants, tags } = data || {}

  if (!title || !time || !location) {
    return { status: 400, data: { code: 'INVALID_INPUT', message: '请填写标题、时间和地点' } }
  }

  const activity = {
    id: `a${Date.now()}`,
    title,
    description: description || '',
    time,
    location,
    maxParticipants: maxParticipants || 10,
    currentParticipants: 1,
    tags: tags || [],
    status: 'upcoming',
    createdBy: { id: user.id, nickname: user.nickname, avatar: user.avatar },
    participants: [{ id: user.id, nickname: user.nickname, avatar: user.avatar }],
    createdAt: new Date().toISOString()
  }

  db.activities.unshift(activity)
  persist()

  return { status: 201, data: { activity } }
}

export function handleJoinActivity(token, activityId) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  const activity = db.activities.find(a => a.id === activityId)
  if (!activity) return { status: 404, data: { code: 'NOT_FOUND', message: '活动不存在' } }

  if (activity.participants.some(p => p.id === userId)) {
    return { status: 409, data: { code: 'ALREADY_JOINED', message: '你已经参加了该活动' } }
  }

  if (activity.currentParticipants >= activity.maxParticipants) {
    return { status: 409, data: { code: 'FULL', message: '活动人数已满' } }
  }

  const user = db.users.find(u => u.id === userId)
  activity.participants.push({
    id: user.id,
    nickname: user.nickname,
    avatar: user.avatar
  })
  activity.currentParticipants = activity.participants.length

  // Notify activity creator
  db.notifications.unshift({
    id: `n${Date.now()}`,
    type: 'activity_invite',
    title: '有人加入了你的活动',
    content: `${user.nickname} 加入了 ${activity.title}`,
    read: false,
    relatedId: activityId,
    createdAt: new Date().toISOString()
  })

  persist()
  return { status: 200, data: { activity } }
}

export function handleLeaveActivity(token, activityId) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  const activity = db.activities.find(a => a.id === activityId)
  if (!activity) return { status: 404, data: { code: 'NOT_FOUND', message: '活动不存在' } }

  if (activity.createdBy.id === userId) {
    return { status: 400, data: { code: 'CREATOR_CANNOT_LEAVE', message: '创建者不能退出活动' } }
  }

  const idx = activity.participants.findIndex(p => p.id === userId)
  if (idx === -1) {
    return { status: 409, data: { code: 'NOT_JOINED', message: '你没有参加该活动' } }
  }

  activity.participants.splice(idx, 1)
  activity.currentParticipants = activity.participants.length

  persist()
  return { status: 200, data: { activity } }
}
