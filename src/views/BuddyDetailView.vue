<template>
  <div class="detail-view">
    <!-- Nav bar -->
    <div class="detail-nav">
      <button class="nav-back" @click="$router.back()">← 返回</button>
      <h3 class="nav-title">搭子详情</h3>
      <div class="nav-placeholder"></div>
    </div>

    <BaseLoading v-if="loading" />

    <BaseError v-else-if="error" :message="error" @retry="fetchDetail" />

    <template v-else-if="buddy">
      <!-- Profile header -->
      <div class="buddy-header">
        <div class="buddy-avatar-lg">{{ buddy.avatar || '😊' }}</div>
        <h2 class="buddy-name-lg">{{ buddy.nickname }}</h2>
        <p class="buddy-bio-lg">{{ buddy.bio }}</p>

        <div class="buddy-stats">
          <div class="stat-item">
            <span class="stat-value">{{ (buddy.interests || []).length }}</span>
            <span class="stat-label">兴趣</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">{{ (buddy.personalityTags || []).length }}</span>
            <span class="stat-label">性格标签</span>
          </div>
        </div>
      </div>

      <!-- Tags -->
      <div class="detail-section">
        <h4 class="section-title">兴趣爱好</h4>
        <div class="tag-grid">
          <BaseTag
            v-for="tag in (buddy.interests || [])"
            :key="tag"
            variant="primary"
          >{{ tag }}</BaseTag>
          <span v-if="!buddy.interests?.length" class="no-data">暂无</span>
        </div>
      </div>

      <div class="detail-section">
        <h4 class="section-title">活动偏好</h4>
        <div class="tag-grid">
          <BaseTag
            v-for="tag in (buddy.activityTypes || [])"
            :key="tag"
            variant="primary"
            dot
          >{{ tag }}</BaseTag>
          <span v-if="!buddy.activityTypes?.length" class="no-data">暂无</span>
        </div>
      </div>

      <div class="detail-section">
        <h4 class="section-title">性格特点</h4>
        <div class="tag-grid">
          <BaseTag
            v-for="tag in (buddy.personalityTags || [])"
            :key="tag"
            variant="default"
          >{{ tag }}</BaseTag>
          <span v-if="!buddy.personalityTags?.length" class="no-data">暂无</span>
        </div>
      </div>

      <div class="detail-section">
        <h4 class="section-title">空闲时间</h4>
        <p class="section-text">{{ buddy.schedule || '暂无' }}</p>
      </div>

      <!-- Action button -->
      <div class="detail-action">
        <BaseButton
          v-if="!isBuddy && !hasPendingRequest"
          variant="primary"
          size="lg"
          block
          @click="handleRequest"
        >
          发送搭子请求
        </BaseButton>
        <BaseButton
          v-else-if="hasPendingRequest"
          variant="secondary"
          size="lg"
          block
          disabled
        >
          已发送请求
        </BaseButton>
        <BaseButton
          v-else
          variant="outline"
          size="lg"
          block
          disabled
        >
          已是搭子 ✓
        </BaseButton>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getBuddyDetail, sendBuddyRequest } from '@/api/buddy.js'
import { showToast } from '@/composables/useToast.js'
import BaseTag from '@/components/common/BaseTag.vue'
import BaseButton from '@/components/common/BaseButton.vue'
import BaseLoading from '@/components/common/BaseLoading.vue'
import BaseError from '@/components/common/BaseError.vue'

const route = useRoute()
const buddy = ref(null)
const isBuddy = ref(false)
const hasPendingRequest = ref(false)
const loading = ref(false)
const error = ref(null)

async function fetchDetail() {
  loading.value = true
  error.value = null
  try {
    const result = await getBuddyDetail(route.params.id)
    buddy.value = result.buddy
    isBuddy.value = result.isBuddy
    hasPendingRequest.value = result.hasPendingRequest
  } catch (err) {
    error.value = err.message || '加载失败'
  } finally {
    loading.value = false
  }
}

async function handleRequest() {
  try {
    await sendBuddyRequest(route.params.id)
    hasPendingRequest.value = true
    showToast('搭子请求已发送', 'success')
  } catch (err) {
    showToast(err.message || '发送失败', 'error')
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

.nav-back {
  font-size: var(--font-size-base);
  color: var(--color-primary);
  font-weight: 500;
}

.nav-title {
  font-size: var(--font-size-lg);
  font-weight: 600;
}

.nav-placeholder { width: 50px; }

.buddy-header {
  text-align: center;
  padding: var(--space-2xl) var(--space-xl);
  background: var(--color-surface);
  margin-bottom: var(--space-md);
}

.buddy-avatar-lg {
  font-size: 80px;
  margin-bottom: var(--space-lg);
}

.buddy-name-lg {
  font-size: var(--font-size-2xl);
  font-weight: 700;
  margin-bottom: var(--space-sm);
}

.buddy-bio-lg {
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
  margin-bottom: var(--space-lg);
}

.buddy-stats {
  display: flex;
  justify-content: center;
  gap: var(--space-2xl);
}

.stat-item {
  text-align: center;
}

.stat-value {
  display: block;
  font-size: var(--font-size-xl);
  font-weight: 700;
  color: var(--color-primary);
}

.stat-label {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
}

.detail-section {
  background: var(--color-surface);
  padding: var(--space-lg);
  margin-bottom: var(--space-sm);
}

.section-title {
  font-size: var(--font-size-base);
  font-weight: 600;
  margin-bottom: var(--space-md);
}

.section-text {
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
}

.tag-grid {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}

.no-data {
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
}

.detail-action {
  padding: var(--space-xl);
  margin-top: var(--space-lg);
}
</style>
