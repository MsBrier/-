<template>
  <div class="match-view">
    <MatchPreferences
      v-if="!matchingStore.preferences"
      @submit="handleSubmitPreferences"
      :loading="matchingStore.loading"
    />

    <template v-else>
      <div class="match-header">
        <h2 class="match-title">✨ 智能匹配</h2>
        <button class="match-edit-btn" @click="showPrefs = true">⚙️ 偏好</button>
      </div>

      <BaseLoading v-if="matchingStore.loading && matchingStore.candidates.length === 0" text="AI 正在为你匹配..." />
      <BaseError v-else-if="matchingStore.error && matchingStore.candidates.length === 0" :message="matchingStore.error" @retry="matchingStore.fetchCandidates()" />
      <BaseEmpty v-else-if="matchingStore.candidates.length === 0" icon="🔍" title="暂无匹配结果" description="当前没有更多可匹配的用户" action-text="刷新匹配" @action="matchingStore.fetchCandidates()" />

      <div v-else-if="matchingStore.currentCandidate" class="card-stack-area">
        <p class="card-counter">💕 剩余 {{ matchingStore.remainingCount }} 人</p>

        <div class="card-stack">
          <MatchCard :key="matchingStore.currentCandidate?.id" :candidate="matchingStore.currentCandidate" @like="handleLike" @pass="handlePass" />
        </div>

        <div class="match-actions">
          <button class="action-btn action-pass" data-hearts @click="handlePass">
            <span>✕</span>
          </button>
          <div class="action-score">
            <span>{{ matchingStore.currentCandidate?.matchScore || 0 }}%</span>
            <small>匹配度</small>
          </div>
          <button class="action-btn action-like" data-hearts @click="handleLike">
            <span>♥</span>
          </button>
        </div>
      </div>

      <BaseEmpty v-else icon="🎉" title="全部看完了！" description="你已经浏览完所有匹配推荐" action-text="重新匹配 💫" @action="matchingStore.fetchCandidates()" />
    </template>

    <BaseModal v-model="showPrefs" title="编辑匹配偏好" max-width="420px">
      <MatchPreferences :initial="matchingStore.preferences" @submit="handleUpdatePreferences" :loading="matchingStore.loading" />
      <template #footer>
        <BaseButton variant="ghost" @click="showPrefs = false">取消</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useMatchingStore } from '@/stores/matching.js'
import { showToast } from '@/composables/useToast.js'
import MatchCard from '@/components/match/MatchCard.vue'
import MatchPreferences from '@/components/match/MatchPreferences.vue'
import BaseLoading from '@/components/common/BaseLoading.vue'
import BaseEmpty from '@/components/common/BaseEmpty.vue'
import BaseError from '@/components/common/BaseError.vue'
import BaseModal from '@/components/common/BaseModal.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const matchingStore = useMatchingStore()
const showPrefs = ref(false)

onMounted(async () => {
  if (matchingStore.preferences) {
    try { await matchingStore.fetchCandidates() } catch { /* store error */ }
  }
})

async function handleSubmitPreferences(prefs) {
  try {
    await matchingStore.submitPreferencesAction(prefs)
    showToast('偏好设置成功，AI 正在为你匹配... ✨', 'success')
    await matchingStore.fetchCandidates()
  } catch { /* handled */ }
}

async function handleUpdatePreferences(prefs) {
  await handleSubmitPreferences(prefs)
  showPrefs.value = false
}

async function handleLike() {
  const candidate = matchingStore.currentCandidate
  if (!candidate) return
  try {
    await matchingStore.sendRequest(candidate.id)
    showToast(`已向 ${candidate.nickname} 发送匹配请求 💌`, 'success')
  } catch { showToast('发送失败，请重试', 'error') }
}

function handlePass() {
  const candidate = matchingStore.currentCandidate
  if (!candidate) return
  matchingStore.pass(candidate.id)
}
</script>

<style scoped>
.match-view {
  min-height: calc(100vh - var(--tab-bar-height) - var(--safe-area-bottom));
  padding: var(--space-lg);
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #FFF0F4 0%, var(--color-bg) 30%);
}

.match-header {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: var(--space-xl);
}

.match-title {
  font-size: var(--font-size-2xl); font-weight: 800;
  background: linear-gradient(135deg, #E87DA0, #F0A0B0);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text;
}

.match-edit-btn {
  padding: 6px 16px;
  background: var(--color-primary-bg);
  color: var(--color-primary-dark);
  border-radius: var(--radius-full);
  font-size: var(--font-size-sm); font-weight: 600;
  transition: all var(--transition-bounce);
}
.match-edit-btn:hover { transform: scale(1.05); }

.card-stack-area {
  flex: 1; display: flex; flex-direction: column;
  align-items: center; gap: var(--space-xl);
}

.card-counter {
  font-size: var(--font-size-sm); color: var(--color-text-muted);
  font-weight: 500;
}

.card-stack {
  flex: 1; display: flex; align-items: center; justify-content: center;
  width: 100%;
}

.match-actions {
  display: flex; align-items: center; gap: var(--space-xl);
  padding: var(--space-lg) 0 var(--space-2xl);
}

.action-btn {
  width: 56px; height: 56px;
  border-radius: var(--radius-full);
  display: flex; align-items: center; justify-content: center;
  font-size: 24px;
  transition: all var(--transition-bounce);
}

.action-pass {
  background: #fff; color: var(--color-text-muted);
  border: 2px solid var(--color-border);
  box-shadow: var(--shadow-sm);
}
.action-pass:hover { border-color: var(--color-danger); color: var(--color-danger); transform: scale(1.1); }

.action-like {
  background: linear-gradient(135deg, #F8A5C2, #F0A0B0);
  color: #fff;
  box-shadow: 0 4px 16px rgba(240, 160, 176, 0.4);
}
.action-like:hover { transform: scale(1.15); box-shadow: 0 6px 24px rgba(240, 160, 176, 0.5); }
.action-like:active { transform: scale(0.95); }

.action-score {
  display: flex; flex-direction: column; align-items: center;
  font-size: var(--font-size-lg); font-weight: 700;
  color: var(--color-primary-dark);
}
.action-score small {
  font-size: var(--font-size-xs); color: var(--color-text-muted); font-weight: 500;
}
</style>
