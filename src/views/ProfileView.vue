<template>
  <div class="profile-view">
    <!-- Profile Header -->
    <div class="profile-header">
      <div class="profile-bg"></div>
      <div class="profile-info">
        <button class="avatar-btn" @click="$router.push('/profile/edit')">
          <BaseAvatar :avatar="user?.avatar" :name="user?.nickname" size="xl" bordered />
        </button>
        <h3 class="profile-nickname">{{ user?.nickname || '未设置昵称' }}</h3>
        <p class="profile-bio">{{ user?.bio || '这个人很懒，什么都没写~' }}</p>
        <button class="edit-profile-btn" @click="$router.push('/profile/edit')">✨ 编辑资料</button>
      </div>

      <div class="profile-stats">
        <div class="stat-item">
          <span class="stat-num">{{ buddies.length }}</span>
          <span class="stat-label">我的搭子</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-num">{{ myCreated.length + myJoined.length }}</span>
          <span class="stat-label">参与活动</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-num">{{ matchHistory.length }}</span>
          <span class="stat-label">匹配记录</span>
        </div>
      </div>
    </div>

    <!-- Menu sections -->
    <div class="menu-sections">
      <div class="menu-section">
        <div class="section-header" @click="showBuddies = !showBuddies">
          <span>🤝 我的搭子 ({{ buddies.length }})</span>
          <span class="section-arrow" :class="{ open: showBuddies }">›</span>
        </div>
        <div v-if="showBuddies" class="section-body">
          <BaseLoading v-if="loadingSections" />
          <BaseEmpty v-else-if="buddies.length === 0" icon="🤝" title="还没有搭子" description="去搭子广场逛逛吧！" />
          <div v-else class="buddy-scroll">
            <div v-for="b in buddies" :key="b.id" class="buddy-mini" @click="$router.push(`/buddy/${b.id}`)">
              <BaseAvatar :avatar="b.avatar" :name="b.nickname" size="md" />
              <span class="buddy-mini-name">{{ b.nickname }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="menu-section">
        <div class="section-header" @click="showActivities = !showActivities">
          <span>📋 我的活动</span>
          <span class="section-arrow" :class="{ open: showActivities }">›</span>
        </div>
        <div v-if="showActivities" class="section-body">
          <BaseLoading v-if="loadingSections" />
          <BaseEmpty v-else-if="myCreated.length === 0 && myJoined.length === 0" icon="📋" title="还没有参加活动" description="去活动组队看看吧！" />
          <div v-else>
            <p v-if="myCreated.length > 0" class="sub-title">我创建的</p>
            <ActivityCard v-for="a in myCreated" :key="a.id" :activity="a" @click="$router.push(`/activity/${a.id}`)" />
            <p v-if="myJoined.length > 0" class="sub-title">我参加的</p>
            <ActivityCard v-for="a in myJoined" :key="a.id" :activity="a" @click="$router.push(`/activity/${a.id}`)" />
          </div>
        </div>
      </div>

      <div class="menu-section">
        <div class="section-header" @click="showHistory = !showHistory">
          <span>✨ 匹配记录 ({{ matchHistory.length }})</span>
          <span class="section-arrow" :class="{ open: showHistory }">›</span>
        </div>
        <div v-if="showHistory" class="section-body">
          <BaseLoading v-if="loadingSections" />
          <BaseEmpty v-else-if="matchHistory.length === 0" icon="✨" title="还没有匹配记录" description="去智能匹配试试吧！" />
          <div v-else class="history-list">
            <div v-for="m in matchHistory" :key="m.userId" class="history-item">
              <BaseAvatar :avatar="m.avatar" :name="m.nickname" size="md" />
              <div class="history-info">
                <span class="history-name">{{ m.nickname }}</span>
                <span class="history-time">{{ formatTime(m.matchedAt) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="menu-sections">
      <button class="menu-item" @click="$router.push('/settings')">
        <span>⚙️ 设置</span>
        <span class="menu-arrow">›</span>
      </button>
      <button class="menu-item menu-item-danger" @click="showLogoutModal = true">
        <span>🚪 退出登录</span>
        <span class="menu-arrow">›</span>
      </button>
    </div>

    <BaseModal v-model="showLogoutModal" title="退出登录" max-width="320px">
      <p style="text-align:center;color:var(--color-text-secondary);">确定要退出登录吗？🥺</p>
      <template #footer>
        <BaseButton variant="ghost" @click="showLogoutModal = false">取消</BaseButton>
        <BaseButton variant="danger" @click="handleLogout">确认退出</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import { useUserStore } from '@/stores/user.js'
import { formatTime } from '@/utils/format.js'
import { showToast } from '@/composables/useToast.js'
import BaseAvatar from '@/components/common/BaseAvatar.vue'
import BaseLoading from '@/components/common/BaseLoading.vue'
import BaseEmpty from '@/components/common/BaseEmpty.vue'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import ActivityCard from '@/components/activity/ActivityCard.vue'

const router = useRouter()
const authStore = useAuthStore()
const userStore = useUserStore()

const showBuddies = ref(false)
const showActivities = ref(false)
const showHistory = ref(false)
const showLogoutModal = ref(false)
const loadingSections = ref(false)

const user = computed(() => authStore.user)
const buddies = computed(() => userStore.buddies)
const matchHistory = computed(() => userStore.matchHistory)
const myCreated = computed(() => userStore.myCreatedActivities)
const myJoined = computed(() => userStore.myJoinedActivities)

async function loadSections() {
  loadingSections.value = true
  try { await Promise.all([userStore.fetchBuddies(), userStore.fetchMyActivities(), userStore.fetchMatchHistory()]) } catch { /* handled */ }
  finally { loadingSections.value = false }
}

function handleLogout() {
  authStore.logout(); userStore.reset()
  showToast('已退出登录 👋', 'info')
  router.replace('/login')
}

onMounted(loadSections)
</script>

<style scoped>
.profile-view { min-height: calc(100vh - var(--tab-bar-height) - var(--safe-area-bottom)); padding-bottom: var(--space-3xl); }
.profile-header { background: var(--color-surface); overflow: hidden; }
.profile-bg {
  height: 100px;
  background: linear-gradient(135deg, #F8A5C2, #FDE4EC, #FFE4D0);
  background-size: 200% 200%;
  animation: gradientShift 4s ease infinite;
}
.profile-info {
  text-align: center; padding: 0 var(--space-xl) var(--space-lg);
  margin-top: -45px; position: relative;
}
.avatar-btn { cursor: pointer; transition: transform var(--transition-bounce); }
.avatar-btn:hover { transform: scale(1.08) rotate(-3deg); }
.profile-nickname { font-size: var(--font-size-xl); font-weight: 800; margin-top: var(--space-md); }
.profile-bio { font-size: var(--font-size-sm); color: var(--color-text-muted); margin: var(--space-xs) 0 var(--space-md); }
.edit-profile-btn {
  padding: 8px 24px; font-size: var(--font-size-sm);
  background: linear-gradient(135deg, #F8A5C2, #F0A0B0);
  color: #fff; border-radius: var(--radius-full); font-weight: 600;
  box-shadow: 0 4px 12px rgba(240, 160, 176, 0.3);
  transition: all var(--transition-bounce);
}
.edit-profile-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 18px rgba(240, 160, 176, 0.4); }

.profile-stats {
  display: flex; align-items: center; justify-content: center;
  padding: var(--space-lg) 0; border-top: 1px solid var(--color-border-light);
}
.stat-item { flex: 1; text-align: center; }
.stat-num { display: block; font-size: var(--font-size-xl); font-weight: 800; color: var(--color-primary-dark); }
.stat-label { font-size: var(--font-size-xs); color: var(--color-text-muted); font-weight: 500; }
.stat-divider { width: 1px; height: 28px; background: var(--color-border); }

.menu-sections { margin-top: var(--space-md); background: var(--color-surface); }
.menu-section { border-bottom: 1px solid var(--color-border-light); }
.section-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: var(--space-lg); font-size: var(--font-size-base); font-weight: 600;
  cursor: pointer; transition: background var(--transition-fast);
}
.section-header:active { background: var(--color-border-light); }
.section-arrow { font-size: var(--font-size-xl); transition: transform var(--transition-bounce); color: var(--color-text-muted); }
.section-arrow.open { transform: rotate(90deg); }
.section-body { padding: 0 var(--space-lg) var(--space-lg); }
.sub-title { font-size: var(--font-size-xs); color: var(--color-text-muted); font-weight: 600; padding: var(--space-sm) 0; }

.buddy-scroll { display: flex; gap: var(--space-lg); overflow-x: auto; padding-bottom: var(--space-sm); }
.buddy-mini { display: flex; flex-direction: column; align-items: center; gap: var(--space-xs); cursor: pointer; flex-shrink: 0; transition: transform var(--transition-bounce); }
.buddy-mini:hover { transform: translateY(-2px); }
.buddy-mini-name { font-size: var(--font-size-xs); color: var(--color-text-secondary); max-width: 60px; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.history-list { display: flex; flex-direction: column; gap: var(--space-md); }
.history-item { display: flex; align-items: center; gap: var(--space-md); }
.history-info { display: flex; flex-direction: column; }
.history-name { font-size: var(--font-size-sm); font-weight: 600; }
.history-time { font-size: var(--font-size-xs); color: var(--color-text-muted); }

.menu-item {
  display: flex; align-items: center; justify-content: space-between;
  width: 100%; padding: var(--space-lg); font-size: var(--font-size-base);
  font-weight: 600; border-bottom: 1px solid var(--color-border-light);
  transition: background var(--transition-fast);
}
.menu-item:active { background: var(--color-border-light); }
.menu-item-danger { color: var(--color-danger); }
.menu-arrow { font-size: var(--font-size-xl); color: var(--color-text-muted); }
</style>
