<template>
  <div class="create-view">
    <div class="detail-nav">
      <button class="nav-back" @click="$router.back()">← 返回</button>
      <h3 class="nav-title">📋 创建活动</h3>
      <div class="nav-placeholder"></div>
    </div>
    <form class="create-form" @submit.prevent="handleCreate">
      <BaseInput v-model="form.title" label="活动标题" placeholder="给活动起个名字吧 ✨" :error="errors.title" />
      <div class="form-group">
        <label class="input-label">活动描述</label>
        <textarea v-model="form.description" class="form-textarea" placeholder="描述一下活动内容..." rows="3"></textarea>
      </div>
      <div class="form-group">
        <label class="input-label">活动时间</label>
        <input v-model="form.time" type="datetime-local" class="form-input" />
        <p v-if="errors.time" class="input-error-text">{{ errors.time }}</p>
      </div>
      <BaseInput v-model="form.location" label="活动地点" placeholder="例如：图书馆3楼" :error="errors.location" />
      <BaseInput v-model.number="form.maxParticipants" type="number" label="最大参与人数" placeholder="请输入人数" :error="errors.maxParticipants" />
      <div class="form-group">
        <label class="input-label">活动标签</label>
        <div class="tag-grid">
          <BaseTag v-for="tag in AVAILABLE_TAGS" :key="tag" :active="form.tags.includes(tag)" :clickable="true" variant="primary" @click="toggleTag(tag)">{{ tag }}</BaseTag>
        </div>
      </div>
      <BaseButton variant="primary" size="lg" block :loading="submitting" data-hearts @click="handleCreate">✨ 创建活动</BaseButton>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useActivityStore } from '@/stores/activity.js'
import { validateRequired } from '@/utils/validators.js'
import { showToast } from '@/composables/useToast.js'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import BaseButton from '@/components/common/BaseButton.vue'

const AVAILABLE_TAGS = ['学习', '运动', '吃饭', '旅行', '游戏', '电影', '健身', '摄影', '逛街', '看展', '桌游', '音乐']
const router = useRouter()
const activityStore = useActivityStore()

const form = reactive({ title: '', description: '', time: '', location: '', maxParticipants: 10, tags: [] })
const errors = reactive({ title: '', time: '', location: '', maxParticipants: '' })
const submitting = ref(false)

function toggleTag(tag) {
  const idx = form.tags.indexOf(tag)
  if (idx === -1) form.tags.push(tag)
  else form.tags.splice(idx, 1)
}

function validate() {
  errors.title = validateRequired(form.title, '活动标题')
  errors.time = validateRequired(form.time, '活动时间')
  errors.location = validateRequired(form.location, '活动地点')
  errors.maxParticipants = form.maxParticipants < 2 ? '至少需要2人' : form.maxParticipants > 100 ? '最多100人' : ''
  return !errors.title && !errors.time && !errors.location && !errors.maxParticipants
}

async function handleCreate() {
  if (!validate()) return
  submitting.value = true
  try {
    const activity = await activityStore.createNewActivity({ ...form, maxParticipants: Number(form.maxParticipants) })
    showToast('活动创建成功！🎉', 'success')
    router.replace(`/activity/${activity.id}`)
  } catch (err) {
    showToast(err.message || '创建失败', 'error')
  } finally { submitting.value = false }
}
</script>

<style scoped>
.create-view { min-height: 100vh; background: var(--color-bg); padding-bottom: var(--space-3xl); }
.detail-nav {
  display: flex; align-items: center; justify-content: space-between;
  padding: var(--space-md) var(--space-lg);
  padding-top: calc(var(--safe-area-top) + var(--space-md));
  background: rgba(255,255,255,0.9); backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--color-border);
  position: sticky; top: 0; z-index: 50;
}
.nav-back { font-size: var(--font-size-base); color: var(--color-primary-dark); font-weight: 600; }
.nav-title { font-size: var(--font-size-lg); font-weight: 700; }
.nav-placeholder { width: 50px; }

.create-form { padding: var(--space-xl); display: flex; flex-direction: column; gap: var(--space-lg); }

.form-group { display: flex; flex-direction: column; gap: 6px; }
.input-label { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-text-secondary); }
.form-input, .form-textarea {
  width: 100%; padding: 11px var(--space-md);
  background: var(--color-surface); border: 2px solid var(--color-border);
  border-radius: var(--radius-md); font-size: var(--font-size-base);
  font-family: inherit; color: var(--color-text-primary);
  transition: all var(--transition-fast); resize: vertical;
}
.form-input:focus, .form-textarea:focus {
  border-color: var(--color-primary); box-shadow: 0 0 0 4px var(--color-primary-bg); outline: none;
}
.input-error-text { font-size: var(--font-size-xs); color: var(--color-danger); }
.tag-grid { display: flex; flex-wrap: wrap; gap: var(--space-sm); }
</style>
