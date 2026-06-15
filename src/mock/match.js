/**
 * Mock AI matching algorithm and handlers.
 */
import { getDb, persist, decodeToken } from './db.js'

function getUserIdFromToken(token) {
  const payload = decodeToken(token)
  return payload ? payload.sub : null
}

/**
 * AI Matching algorithm:
 * - Interest overlap: 30 points
 * - Activity type overlap: 30 points
 * - Schedule compatibility: 20 points
 * - Personality tag overlap: 20 points
 * - Random jitter: +/- 5 points
 */
export function computeCompatibility(userA, userB) {
  if (!userA || !userB) return 0

  const interestsA = userA.interests || []
  const interestsB = userB.interests || []
  const activityTypesA = userA.activityTypes || []
  const activityTypesB = userB.activityTypes || []
  const personalityA = userA.personalityTags || []
  const personalityB = userB.personalityTags || []

  // Interest overlap: 30 pts
  const interestOverlap = interestsA.filter(i => interestsB.includes(i)).length
  const interestScore = interestsA.length > 0 && interestsB.length > 0
    ? (interestOverlap / Math.max(interestsA.length, interestsB.length)) * 30
    : 15 // neutral if one party has no interests

  // Activity type overlap: 30 pts
  const activityOverlap = activityTypesA.filter(a => activityTypesB.includes(a)).length
  const activityScore = activityTypesA.length > 0 && activityTypesB.length > 0
    ? (activityOverlap / Math.max(activityTypesA.length, activityTypesB.length)) * 30
    : 15

  // Schedule compatibility: 20 pts (simple keyword matching)
  let scheduleScore = 10 // neutral default
  const schedA = (userA.schedule || '').toLowerCase()
  const schedB = (userB.schedule || '').toLowerCase()
  const scheduleKeywords = ['晚上', '周末', '全天', '课余', '工作日', '上午', '下午']
  const matchesA = scheduleKeywords.filter(k => schedA.includes(k))
  const matchesB = scheduleKeywords.filter(k => schedB.includes(k))
  if (matchesA.length > 0 && matchesB.length > 0) {
    const schedOverlap = matchesA.filter(k => matchesB.includes(k)).length
    scheduleScore = (schedOverlap / Math.max(matchesA.length, matchesB.length)) * 20
  }

  // Personality tag overlap: 20 pts
  const personalityOverlap = personalityA.filter(p => personalityB.includes(p)).length
  const personalityScore = personalityA.length > 0 && personalityB.length > 0
    ? (personalityOverlap / Math.max(personalityA.length, personalityB.length)) * 20
    : 10

  // Jitter: +/- 5
  const jitter = (Math.random() - 0.5) * 10

  const score = Math.round(Math.max(0, Math.min(100, interestScore + activityScore + scheduleScore + personalityScore + jitter)))
  return score
}

export function handleSubmitPreferences(token, data) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  const user = db.users.find(u => u.id === userId)
  if (!user) return { status: 404, data: { code: 'USER_NOT_FOUND', message: '用户不存在' } }

  // Save preferences to user profile
  if (data.interests) user.interests = data.interests
  if (data.activityTypes) user.activityTypes = data.activityTypes
  if (data.schedule) user.schedule = data.schedule
  if (data.personalityTags) user.personalityTags = data.personalityTags

  db.matchPreferences[userId] = data
  persist()

  return { status: 200, data: { preferences: data } }
}

export function handleGetCandidates(token) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const db = getDb()
  const currentUser = db.users.find(u => u.id === userId)
  if (!currentUser) return { status: 404, data: { code: 'USER_NOT_FOUND', message: '用户不存在' } }

  // Get existing buddies and pending requests to exclude
  const buddyIds = db.buddies[userId] || []
  const pendingRequestIds = db.matchRequests
    .filter(r => (r.fromUserId === userId || r.toUserId === userId) && r.status === 'pending')
    .map(r => r.fromUserId === userId ? r.toUserId : r.fromUserId)

  const excludeIds = new Set([userId, ...buddyIds, ...pendingRequestIds])

  // Compute compatibility for all other users
  const candidates = db.users
    .filter(u => !excludeIds.has(u.id))
    .map(u => {
      const { password: _, ...safe } = u
      return {
        ...safe,
        matchScore: computeCompatibility(currentUser, u)
      }
    })
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 20)

  return { status: 200, data: { candidates } }
}

export function handleSendMatchRequest(token, data) {
  const userId = getUserIdFromToken(token)
  if (!userId) return { status: 401, data: { code: 'UNAUTHORIZED', message: '未登录' } }

  const { toUserId } = data || {}
  if (!toUserId) return { status: 400, data: { code: 'INVALID_INPUT', message: '缺少目标用户' } }

  const db = getDb()

  // Check existing
  const existing = db.matchRequests.find(r =>
    ((r.fromUserId === userId && r.toUserId === toUserId) ||
      (r.fromUserId === toUserId && r.toUserId === userId)) &&
    (r.status === 'pending' || r.status === 'accepted')
  )
  if (existing) {
    return { status: 409, data: { code: 'REQUEST_EXISTS', message: '已经发送过请求或已是搭子' } }
  }

  const request = {
    id: `mr${Date.now()}`,
    fromUserId: userId,
    toUserId,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }

  db.matchRequests.push(request)

  // Create notification for the target user
  const fromUser = db.users.find(u => u.id === userId)
  db.notifications.unshift({
    id: `n${Date.now()}`,
    type: 'match',
    title: '新的匹配请求',
    content: `${fromUser?.nickname || '未知用户'} 想和你成为搭子`,
    read: false,
    relatedId: userId,
    createdAt: new Date().toISOString()
  })

  persist()
  return { status: 201, data: { requestId: request.id, status: 'pending' } }
}

export function handleRespondToMatch(token, requestId, data) {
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
    // Add to each other's buddy lists
    if (!db.buddies[userId]) db.buddies[userId] = []
    if (!db.buddies[request.fromUserId]) db.buddies[request.fromUserId] = []
    if (!db.buddies[userId].includes(request.fromUserId)) db.buddies[userId].push(request.fromUserId)
    if (!db.buddies[request.fromUserId].includes(userId)) db.buddies[request.fromUserId].push(userId)

    // Notify the requester
    const toUser = db.users.find(u => u.id === userId)
    db.notifications.unshift({
      id: `n${Date.now()}`,
      type: 'match',
      title: '匹配成功',
      content: `${toUser?.nickname || '对方'} 接受了你的匹配请求`,
      read: false,
      relatedId: userId,
      createdAt: new Date().toISOString()
    })
  }

  persist()
  return { status: 200, data: { status: request.status } }
}
