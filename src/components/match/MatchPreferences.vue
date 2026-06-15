<template>
  <div class="preferences-container">
    <div v-if="!initial" class="prefs-intro">
      <div class="prefs-icon">🎯</div>
      <h2 class="prefs-title">设置你的匹配偏好</h2>
      <p class="prefs-desc">AI 将根据你的偏好智能推荐最合适的搭子 ✨</p>
    </div>

    <div class="prefs-form">
      <div class="prefs-section">
        <label class="prefs-label">🎨 兴趣标签（多选）</label>
        <div class="tag-grid">
          <BaseTag v-for="tag in INTERESTS" :key="tag" :active="form.interests.includes(tag)" :clickable="true" variant="primary" @click="toggleTag('interests', tag)">{{ tag }}</BaseTag>
        </div>
      </div>
      <div class="prefs-section">
        <label class="prefs-label">🏃 活动类型（多选）</label>
        <div class="tag-grid">
          <BaseTag v-for="tag in ACTIVITY_TYPES" :key="tag" :active="form.activityTypes.includes(tag)" :clickable="true" variant="primary" @click="toggleTag('activityTypes', tag)">{{ tag }}</BaseTag>
        </div>
      </div>
      <div class="prefs-section">
        <label class="prefs-label">🕐 空闲时间</label>
        <div class="tag-grid">
          <BaseTag v-for="s in SCHEDULES" :key="s" :active="form.schedule === s" :clickable="true" variant="primary" @click="form.schedule = form.schedule === s ? '' : s">{{ s }}</BaseTag>
        </div>
      </div>
      <div class="prefs-section">
        <label class="prefs-label">💝 性格标签（多选）</label>
        <div class="tag-grid">
          <BaseTag v-for="tag in PERSONALITIES" :key="tag" :active="form.personalityTags.includes(tag)" :clickable="true" variant="primary" @click="toggleTag('personalityTags', tag)">{{ tag }}</BaseTag>
        </div>
      </div>

      <BaseButton variant="primary" size="lg" block :loading="loading" data-hearts @click="$emit('submit', { ...form })">✨ 开始匹配</BaseButton>
    </div>
  </div>
</template>

<script setup>
import { reactive, onMounted } from 'vue'
import BaseTag from '@/components/common/BaseTag.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const INTERESTS = ['阅读', '编程', '摄影', '绘画', '音乐', '电影', '旅行', '健身', '篮球', '足球', '羽毛球', '桌游', '电竞', '烹饪', '舞蹈', '骑行', '滑板', '志愿者']
const ACTIVITY_TYPES = ['学习', '运动', '吃饭', '旅行', '游戏', '电影', '健身', '摄影', '逛街', '看展']
const SCHEDULES = ['工作日晚上', '周末全天', '随时可约', '课余时间', '上午', '下午']
const PERSONALITIES = ['外向开朗', '安静内敛', '幽默风趣', '细心体贴', '热情主动', '理性冷静', '文艺清新', '运动阳光']

const props = defineProps({ initial: { type: Object, default: null }, loading: { type: Boolean, default: false } })
defineEmits(['submit'])

const form = reactive({ interests: [], activityTypes: [], schedule: '', personalityTags: [] })

onMounted(() => {
  if (props.initial) {
    form.interests = [...(props.initial.interests || [])]
    form.activityTypes = [...(props.initial.activityTypes || [])]
    form.schedule = props.initial.schedule || ''
    form.personalityTags = [...(props.initial.personalityTags || [])]
  }
})

function toggleTag(field, tag) {
  const arr = form[field]
  if (Array.isArray(arr)) {
    const idx = arr.indexOf(tag)
    if (idx === -1) arr.push(tag); else arr.splice(idx, 1)
  }
}
</script>

<style scoped>
.preferences-container { padding: var(--space-lg); }
.prefs-intro { text-align: center; margin-bottom: var(--space-2xl); padding-top: var(--space-2xl); }
.prefs-icon { font-size: 56px; margin-bottom: var(--space-lg); animation: float 3s ease-in-out infinite; }
.prefs-title { font-size: var(--font-size-2xl); font-weight: 800; margin-bottom: var(--space-sm); }
.prefs-desc { color: var(--color-text-muted); font-size: var(--font-size-sm); }
.prefs-form { display: flex; flex-direction: column; gap: var(--space-xl); }
.prefs-section { display: flex; flex-direction: column; gap: var(--space-sm); }
.prefs-label { font-size: var(--font-size-sm); font-weight: 700; color: var(--color-text-secondary); }
.tag-grid { display: flex; flex-wrap: wrap; gap: var(--space-sm); }
</style>
