<template>
  <div class="detail-view">
    <!-- Nav bar -->
    <div class="detail-nav">
      <button class="nav-back" @click="$router.back()">← 返回</button>
      <h3 class="nav-title">活动详情</h3>
      <div class="nav-placeholder"></div>
    </div>

    <BaseLoading v-if="loading" />

    <BaseError v-else-if="error" :message="error" @retry="fetchDetail" />

    <template v-else-if="activity">
      <!-- Activity header -->
      <div class="activity-header">
        <div class="activity-status-row">
          <ActivityStatusTag :status="activity.status" />
        </div>
        <h2 class="activity-title-lg">{{ activity.title }}</h2>
        <p class="activity-desc-lg">{{ activity.description }}</p>

        <div class="activity-meta-lg">
          <div class="meta-row-lg">
            <span>🕐</span>
            <span>{{ formatDateTime(activity.time) }}</span>
          </div>
          <div class="meta-row-lg">
            <span>📍</span>
            <span>{{ activity.location }}</span>
          </div>
          <div class="meta-row-lg">
            <span>👥</span>
            <span>{{ activity.currentParticipants }}/{{ activity.maxParticipants }} 人</span>
          </div>
          <div class="meta-row-lg" v-if="activity.createdBy">
            <span>👤</span>
            <span>发起人：{{ activity.createdBy.nickname }}</span>
          </div>
        </div>

        <div v-if="activity.tags?.length" class="activity-tags-lg">
          <BaseTag
            v-for="tag in activity.tags"
            :key="tag"
            variant="primary"
          >{{ tag }}</BaseTag>
        </div>
      </div>

      <!-- Participants -->
      <div class="participants-section">
        <h4 class="section-title">参与成员 ({{ activity.participants?.length || 0 }})</h4>
        <div class="participants-grid">
          <div
            v-for="p in activity.participants"
            :key="p.id"
            class="participant-item"
          >
            <BaseAvatar :avatar="p.avatar" :name="p.nickname" size="md" />
            <span class="participant-name">{{ p.nickname }}</span>
          </div>
        </div>
      </div>

      <!-- Action button -->
      <div class="detail-action">
        <BaseButton
          v-if="!activity.isJoined && activity.status === 'upcoming'"
          variant="primary"
          size="lg"
          block
          :disabled="activity.currentParticipants >= activity.maxParticipants"
          @click="handleJoin"
        >
          {{ activity.currentParticipants >= activity.maxParticipants ? '人数已满' : '加入活动' }}
        </BaseButton>
        <BaseButton
          v-else-if="activity.isJoined && activity.status !== 'completed' && activity.createdBy?.id !== currentUserId"
          variant="outline"
          size="lg"
          block
          @click="handleLeave"
        >
          退出活动
        </BaseButton>
        <BaseButton
          v-else-if="activity.status === 'completed'"
          variant="secondary"
          size="lg"
          block
          disabled
        >
          活动已结束
        </BaseButton>
        <BaseButton
          v-else
          variant="secondary"
          size="lg"
          block
          disabled
        >
          {{ activity.createdBy?.id === currentUserId ? '你是发起人' : '已加入 ✓' }}
        </BaseButton>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useActivityStore } from '@/stores/activity.js'
import { useAuthStore } from '@/stores/auth.js'
import { formatDateTime } from '@/utils/format.js'
import { showToast } from '@/composables/useToast.js'
import ActivityStatusTag from '@/components/activity/ActivityStatusTag.vue'
import BaseAvatar from '@/components/common/BaseAvatar.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseLoading from '@/components/common/BaseLoading.vue'
import BaseError from '@/components/common/BaseError.vue'

const route = useRoute()
const activityStore = useActivityStore()
const authStore = useAuthStore()

const activity = ref(null)
const loading = ref(false)
const error = ref(null)

const currentUserId = computed(() => authStore.userId)

async function fetchDetail() {
  loading.value = true
  error.value = null
  try {
    activity.value = await activityStore.fetchActivityDetail(route.params.id)
  } catch (err) {
    error.value = err.message || '加载失败'
  } finally {
    loading.value = false
  }
}

async function handleJoin() {
  try {
    const updated = await activityStore.joinActivityAction(route.params.id)
    activity.value = updated
    showToast('已加入活动', 'success')
  } catch (err) {
    showToast(err.message || '加入失败', 'error')
  }
}

async function handleLeave() {
  try {
    const updated = await activityStore.leaveActivityAction(route.params.id)
    activity.value = updated
    showToast('已退出活动', 'info')
  } catch (err) {
    showToast(err.message || '退出失败', 'error')
  }
}

onMounted(fetchDetail)
</script>

<style scoped>
.detail-view {
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: var(--space-3xl);
}

.detail-nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-md) var(--space-lg);
  padding-top: calc(var(--safe-area-top) + var(--space-md));
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 50;
}

.nav-back { font-size: var(--font-size-base); color: var(--color-primary); font-weight: 500; }
.nav-title { font-size: var(--font-size-lg); font-weight: 600; }
.nav-placeholder { width: 50px; }

.activity-header {
  background: var(--color-surface);
  padding: var(--space-xl);
  margin-bottom: var(--space-md);
}

.activity-status-row { margin-bottom: var(--space-md); }

.activity-title-lg {
  font-size: var(--font-size-xl);
  font-weight: 700;
  margin-bottom: var(--space-sm);
}

.activity-desc-lg {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  line-height: 1.6;
  margin-bottom: var(--space-lg);
}

.activity-meta-lg {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  margin-bottom: var(--space-md);
}

.meta-row-lg {
  display: flex;
  gap: var(--space-sm);
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.activity-tags-lg {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.participants-section {
  background: var(--color-surface);
  padding: var(--space-xl);
  margin-bottom: var(--space-md);
}

.section-title {
  font-size: var(--font-size-base);
  font-weight: 600;
  margin-bottom: var(--space-lg);
}

.participants-grid {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-lg);
}

.participant-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-xs);
}

.participant-name {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  max-width: 60px;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.detail-action {
  padding: var(--space-xl);
  margin-top: var(--space-lg);
}
</style>
