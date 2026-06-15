/**
 * In-memory database with localStorage persistence.
 * Seeds 20 dummy users, 5 activities, and sample notifications on first load.
 */

const DB_KEY = 'camm_mock_db'

// --- Seed data generators ---
const INTERESTS = ['阅读', '编程', '摄影', '绘画', '音乐', '电影', '旅行', '健身', '篮球', '足球', '羽毛球', '桌游', '电竞', '烹饪', '舞蹈', '书法', '辩论', '志愿者', '骑行', '滑板']
const PERSONALITIES = ['外向开朗', '安静内敛', '幽默风趣', '细心体贴', '热情主动', '理性冷静', '文艺清新', '运动阳光']
const ACTIVITY_TYPES = ['学习', '运动', '吃饭', '旅行', '游戏', '电影', '健身', '摄影', '逛街', '看展']

function pickRandom(arr, min = 1, max = 4) {
  const n = min + Math.floor(Math.random() * (max - min + 1))
  const shuffled = [...arr].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, n)
}

function generateMockUsers() {
  const avatars = [
    '🐱', '🐶', '🐼', '🦊', '🐰', '🐨', '🐯', '🐸',
    '🦁', '🐮', '🐷', '🐵', '🐔', '🐧', '🦄', '🐬',
    '🐢', '🦋', '🐙', '🦉'
  ]
  const nicknames = [
    '学霸小明', '运动达人', '吃货小分队', '旅行青蛙', '游戏高手',
    '文艺青年', '摄影爱好者', '音乐才子', '街舞少年', '代码诗人',
    '篮球小子', '电影迷', '健身达人', '猫咪控', '星空探索者',
    '书虫一枚', '滑板少女', '画画小白', '桌游王者', '骑行侠客'
  ]

  return nicknames.map((name, i) => ({
    id: `u${i + 1}`,
    nickname: name,
    avatar: avatars[i],
    bio: `大家好，我是${name}，希望找到志同道合的朋友一起玩耍~`,
    phone: `1380000${String(i + 1).padStart(4, '0')}`,
    email: `user${i + 1}@campus.edu.cn`,
    interests: pickRandom(INTERESTS, 2, 5),
    activityTypes: pickRandom(ACTIVITY_TYPES, 2, 4),
    personalityTags: pickRandom(PERSONALITIES, 1, 3),
    schedule: ['工作日晚上', '周末全天', '随时可约', '课余时间'][i % 4],
    contact: `WeChat: ${name.toLowerCase().replace(/\s/g, '')}`,
    createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 3600 * 1000).toISOString()
  }))
}

function generateMockActivities() {
  const activities = [
    { title: '周末图书馆自习', description: '一起去图书馆学习，互相监督，奋战期末！', location: '图书馆3楼', tags: ['学习', '阅读'], maxParticipants: 6 },
    { title: '篮球3v3约战', description: '阳光明媚的下午，来一场酣畅淋漓的篮球赛吧', location: '东区篮球场', tags: ['运动', '篮球'], maxParticipants: 6 },
    { title: '新餐厅探店', description: '学校北门新开的火锅店，据说很不错，AA制', location: '北门火锅店', tags: ['吃饭', '探店'], maxParticipants: 4 },
    { title: '周末爬山徒步', description: '近郊小山徒步，呼吸新鲜空气，强度适中', location: '西山景区', tags: ['旅行', '运动'], maxParticipants: 8 },
    { title: '深夜开黑LOL', description: '峡谷之巅，五排车队缺2人，有语音', location: '线上', tags: ['游戏', '电竞'], maxParticipants: 5 },
    { title: '摄影外拍活动', description: '拍摄校园春色，互相交流摄影技巧', location: '校园各处', tags: ['摄影', '旅行'], maxParticipants: 10 },
    { title: '桌游之夜', description: '狼人杀、卡坦岛、UNO，应有尽有', location: '学生活动中心', tags: ['桌游', '娱乐'], maxParticipants: 12 },
    { title: '晨跑打卡团', description: '每天早上6:30操场集合，互相监督', location: '操场', tags: ['运动', '健身'], maxParticipants: 20 },
  ]

  return activities.map((a, i) => ({
    id: `a${i + 1}`,
    ...a,
    time: new Date(Date.now() + (i * 2 + 1) * 24 * 3600 * 1000).toISOString(),
    status: 'upcoming',
    createdBy: { id: 'u1', nickname: '学霸小明', avatar: '🐱' },
    participants: [
      { id: 'u1', nickname: '学霸小明', avatar: '🐱' },
      { id: `u${i + 2}`, nickname: `mock_user_${i + 2}`, avatar: ['🐶', '🐼', '🦊', '🐰', '🐨', '🐯', '🐸', '🦁'][i] }
    ],
    currentParticipants: 2,
    createdAt: new Date(Date.now() - Math.random() * 5 * 24 * 3600 * 1000).toISOString()
  }))
}

function generateMockNotifications() {
  return [
    { id: 'n1', type: 'match', title: '新的匹配', content: '运动达人 与你匹配成功！', read: false, relatedId: 'u2', createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString() },
    { id: 'n2', type: 'buddy_request', title: '搭子请求', content: '吃货小分队 想成为你的搭子', read: false, relatedId: 'u3', createdAt: new Date(Date.now() - 8 * 3600 * 1000).toISOString() },
    { id: 'n3', type: 'activity_invite', title: '活动邀请', content: '学霸小明 邀请你参加 周末图书馆自习', read: false, relatedId: 'a1', createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString() },
    { id: 'n4', type: 'system', title: '系统通知', content: '欢迎加入校园搭子！完善个人资料可以获得更精准的匹配哦~', read: true, relatedId: null, createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString() },
    { id: 'n5', type: 'match', title: '新的匹配', content: '摄影爱好者 与你匹配成功！', read: true, relatedId: 'u7', createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString() },
  ]
}

// --- Database ---
let db = null

function getDefaultDb() {
  return {
    users: generateMockUsers(),
    activities: generateMockActivities(),
    notifications: generateMockNotifications(),
    matchPreferences: {},
    matchRequests: [],
    buddyRequests: [],
    buddies: {},
    currentUserId: null
  }
}

function loadDb() {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      // Merge with defaults to handle new fields
      const defaults = getDefaultDb()
      return { ...defaults, ...parsed }
    }
  } catch {
    // corrupted data, reset
  }
  return getDefaultDb()
}

function saveDb() {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch {
    // storage full
  }
}

export function getDb() {
  if (!db) {
    db = loadDb()
  }
  return db
}

export function resetDb() {
  db = getDefaultDb()
  saveDb()
  return db
}

export function persist() {
  saveDb()
}

/**
 * Generate a simple JWT-like token (not cryptographically secure — mock only).
 */
export function generateToken(userId) {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload = btoa(JSON.stringify({
    sub: userId,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 3600 // 1 hour
  }))
  const signature = btoa('mock_signature_' + userId)
  return `${header}.${payload}.${signature}`
}

export function decodeToken(token) {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const payload = JSON.parse(atob(parts[1]))
    if (payload.exp * 1000 < Date.now()) return null // expired
    return payload
  } catch {
    return null
  }
}
