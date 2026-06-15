<template>
  <div class="match-card-wrapper">
    <div ref="cardRef" class="match-card" :style="cardStyle">
      <div class="card-avatar-section">
        <div class="card-avatar-glow"></div>
        <div class="card-avatar">{{ candidate.avatar || '😊' }}</div>
        <div v-if="swipeState === 'like'" class="swipe-overlay swipe-like">❤️ 喜欢</div>
        <div v-if="swipeState === 'pass'" class="swipe-overlay swipe-pass">✕ 跳过</div>
      </div>

      <div class="card-info">
        <div class="card-name-row">
          <h3 class="card-name">{{ candidate.nickname }}</h3>
          <span class="card-score">{{ candidate.matchScore }}% 匹配</span>
        </div>

        <p class="card-bio">{{ candidate.bio || '这个人很懒，什么都没写~' }}</p>

        <div class="card-tags">
          <BaseTag v-for="tag in candidate.interests?.slice(0, 4)" :key="tag" variant="primary" dot>{{ tag }}</BaseTag>
          <BaseTag v-for="tag in candidate.personalityTags?.slice(0, 2)" :key="'p-' + tag" variant="default">{{ tag }}</BaseTag>
        </div>

        <div class="card-meta">
          <span class="meta-item">🕐 {{ candidate.schedule || '时间灵活' }}</span>
        </div>
      </div>

      <div class="score-bar">
        <div class="score-fill" :style="{ width: candidate.matchScore + '%' }"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import BaseTag from '@/components/common/BaseTag.vue'

const props = defineProps({ candidate: { type: Object, required: true } })
const emit = defineEmits(['like', 'pass'])

const cardRef = ref(null)
const dragX = ref(0)
const swipeState = ref(null)
const isLeaving = ref(false)

const cardStyle = computed(() => {
  if (isLeaving.value) {
    return {
      transform: `translateX(${swipeState.value === 'like' ? 500 : -500}px) rotate(${swipeState.value === 'like' ? 20 : -20}deg)`,
      opacity: 0, transition: 'all 0.3s ease-out'
    }
  }
  return {
    transform: `translateX(${dragX.value}px) rotate(${dragX.value * 0.05}deg)`,
    transition: dragX.value === 0 ? 'transform 0.3s ease' : 'none'
  }
})

let startX = 0, startY = 0

function onTouchStart(e) {
  if (isLeaving.value) return
  startX = e.touches[0].clientX; startY = e.touches[0].clientY
}
function onTouchMove(e) {
  if (isLeaving.value) return
  const diffX = e.touches[0].clientX - startX
  const diffY = e.touches[0].clientY - startY
  if (Math.abs(diffX) > Math.abs(diffY)) {
    dragX.value = diffX
    if (diffX > 80) swipeState.value = 'like'
    else if (diffX < -80) swipeState.value = 'pass'
    else swipeState.value = null
  }
}
function onTouchEnd() {
  if (isLeaving.value) return
  if (Math.abs(dragX.value) > 100) {
    isLeaving.value = true
    setTimeout(() => {
      if (swipeState.value === 'like') emit('like')
      else emit('pass')
    }, 300)
  } else { dragX.value = 0; swipeState.value = null }
}

onMounted(() => {
  const el = cardRef.value
  if (el) {
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: true })
    el.addEventListener('touchend', onTouchEnd)
  }
})
onUnmounted(() => {
  const el = cardRef.value
  if (el) {
    el.removeEventListener('touchstart', onTouchStart)
    el.removeEventListener('touchmove', onTouchMove)
    el.removeEventListener('touchend', onTouchEnd)
  }
})
</script>

<style scoped>
.match-card-wrapper {
  width: 100%; max-width: 340px;
  perspective: 1000px;
}

.match-card {
  background: var(--color-surface);
  border-radius: var(--radius-2xl);
  overflow: hidden;
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--color-border);
  user-select: none;
  touch-action: pan-y;
  animation: bounceInUp 0.4s ease;
}

.card-avatar-section {
  position: relative;
  height: 220px;
  background: linear-gradient(135deg, #FDE4EC, #FFF0F4, #FFE4D0);
  display: flex; align-items: center; justify-content: center;
  overflow: hidden;
}

.card-avatar-glow {
  position: absolute;
  width: 140px; height: 140px;
  background: radial-gradient(circle, rgba(248,165,194,0.3) 0%, transparent 70%);
  border-radius: 50%;
  animation: pulse 2s ease-in-out infinite;
}

.card-avatar {
  font-size: 80px;
  position: relative; z-index: 1;
  transition: transform 0.3s ease;
}

.swipe-overlay {
  position: absolute; top: 16px;
  padding: 6px 18px; border-radius: var(--radius-md);
  font-size: var(--font-size-lg); font-weight: 700;
  z-index: 2;
}
.swipe-like { right: 16px; background: rgba(126, 203, 154, 0.9); color: #fff; transform: rotate(15deg); }
.swipe-pass { left: 16px; background: rgba(244, 160, 160, 0.9); color: #fff; transform: rotate(-15deg); }

.card-info { padding: var(--space-lg); }

.card-name-row {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: var(--space-sm);
}
.card-name { font-size: var(--font-size-xl); font-weight: 700; }

.card-score {
  font-size: var(--font-size-sm); font-weight: 700;
  background: linear-gradient(135deg, #F8A5C2, #F0A0B0);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  background-clip: text;
}

.card-bio {
  font-size: var(--font-size-sm); color: var(--color-text-secondary);
  margin-bottom: var(--space-md); line-height: 1.5;
}

.card-tags {
  display: flex; flex-wrap: wrap; gap: var(--space-xs);
  margin-bottom: var(--space-md);
}

.card-meta { display: flex; gap: var(--space-md); }
.meta-item { font-size: var(--font-size-xs); color: var(--color-text-muted); }

.score-bar { height: 4px; background: var(--color-border-light); }
.score-fill {
  height: 100%;
  background: linear-gradient(90deg, #F8A5C2, #F0A0B0, #E87DA0);
  border-radius: 0 2px 2px 0;
  transition: width 0.8s ease;
}
</style>
