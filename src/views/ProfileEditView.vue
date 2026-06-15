<template>
  <div class="edit-view">
    <div class="detail-nav">
      <button class="nav-back" @click="$router.back()">← 返回</button>
      <h3 class="nav-title">编辑资料</h3>
      <button class="nav-save" @click="handleSave">保存</button>
    </div>

    <BaseLoading v-if="userStore.loading && !form.nickname" />

    <form v-else class="edit-form" @submit.prevent="handleSave">
      <!-- Avatar picker -->
      <div class="avatar-section">
        <div class="avatar-preview">{{ form.avatar || '😊' }}</div>
        <p class="avatar-hint">点击选择头像</p>
        <div class="emoji-picker">
          <button
            v-for="emoji in AVATARS"
            :key="emoji"
            type="button"
            class="emoji-option"
            :class="{ selected: form.avatar === emoji }"
            @click="form.avatar = emoji"
          >{{ emoji }}</button>
        </div>
      </div>

      <BaseInput
        v-model="form.nickname"
        label="昵称"
        placeholder="输入你的昵称"
        :error="errors.nickname"
      />

      <div class="form-group">
        <label class="input-label">个人简介</label>
        <textarea
          v-model="form.bio"
          class="form-textarea"
          placeholder="介绍一下自己..."
          rows="3"
          maxlength="200"
        ></textarea>
      </div>

      <BaseInput
        v-model="form.contact"
        label="联系方式"
        placeholder="WeChat / QQ（可选）"
      />

      <div class="form-group">
        <label class="input-label">兴趣爱好</label>
        <div class="tag-grid">
          <BaseTag
            v-for="tag in INTERESTS"
            :key="tag"
            :active="(form.interests || []).includes(tag)"
            :clickable="true"
            variant="primary"
            @click="toggleArr('interests', tag)"
          >{{ tag }}</BaseTag>
        </div>
      </div>

      <div class="form-group">
        <label class="input-label">性格标签</label>
        <div class="tag-grid">
          <BaseTag
            v-for="tag in PERSONALITIES"
            :key="tag"
            :active="(form.personalityTags || []).includes(tag)"
            :clickable="true"
            variant="primary"
            @click="toggleArr('personalityTags', tag)"
          >{{ tag }}</BaseTag>
        </div>
      </div>

      <div class="form-group">
        <label class="input-label">空闲时间</label>
        <div class="tag-grid">
          <BaseTag
            v-for="s in SCHEDULES"
            :key="s"
            :active="form.schedule === s"
            :clickable="true"
            variant="primary"
            @click="form.schedule = form.schedule === s ? '' : s"
          >{{ s }}</BaseTag>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup>
import { reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import { useUserStore } from '@/stores/user.js'
import { validateNickname } from '@/utils/validators.js'
import { showToast } from '@/composables/useToast.js'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import BaseLoading from '@/components/common/BaseLoading.vue'

const AVATARS = ['😊', '😎', '🤓', '🧑‍🎓', '🦊', '🐱', '🐶', '🐼', '🐰', '🐨', '🐯', '🦁', '🦄', '🐬', '🦋', '🌟']
const INTERESTS = ['阅读', '编程', '摄影', '绘画', '音乐', '电影', '旅行', '健身', '篮球', '羽毛球', '桌游', '电竞', '烹饪', '舞蹈', '骑行', '滑板']
const PERSONALITIES = ['外向开朗', '安静内敛', '幽默风趣', '细心体贴', '热情主动', '理性冷静', '文艺清新', '运动阳光']
const SCHEDULES = ['工作日晚上', '周末全天', '随时可约', '课余时间', '上午', '下午']

const router = useRouter()
const authStore = useAuthStore()
const userStore = useUserStore()

const form = reactive({
  avatar: '',
  nickname: '',
  bio: '',
  contact: '',
  interests: [],
  personalityTags: [],
  schedule: ''
})

const errors = reactive({
  nickname: ''
})

onMounted(async () => {
  try {
    await userStore.fetchProfile()
  } catch { /* handled */ }

  const profile = userStore.profile || authStore.user
  if (profile) {
    form.avatar = profile.avatar || '😊'
    form.nickname = profile.nickname || ''
    form.bio = profile.bio || ''
    form.contact = profile.contact || ''
    form.interests = [...(profile.interests || [])]
    form.personalityTags = [...(profile.personalityTags || [])]
    form.schedule = profile.schedule || ''
  }
})

function toggleArr(field, value) {
  const arr = form[field]
  if (!Array.isArray(arr)) return
  const idx = arr.indexOf(value)
  if (idx === -1) arr.push(value)
  else arr.splice(idx, 1)
}

async function handleSave() {
  errors.nickname = validateNickname(form.nickname)
  if (errors.nickname) return

  try {
    await userStore.updateProfileAction({ ...form })
    showToast('资料已保存', 'success')
    router.back()
  } catch (err) {
    showToast(err.message || '保存失败', 'error')
  }
}
</script>

<style scoped>
.edit-view {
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
.nav-save { font-size: var(--font-size-base); color: var(--color-primary); font-weight: 600; }

.edit-form {
  padding: var(--space-xl);
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.avatar-section {
  text-align: center;
  padding-bottom: var(--space-lg);
}

.avatar-preview {
  font-size: 64px;
  margin-bottom: var(--space-sm);
}

.avatar-hint {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
  margin-bottom: var(--space-md);
}

.emoji-picker {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-sm);
}

.emoji-option {
  font-size: 28px;
  padding: 4px;
  border-radius: var(--radius-md);
  transition: transform var(--transition-fast);
  background: transparent;
}

.emoji-option:hover {
  transform: scale(1.2);
}

.emoji-option.selected {
  background: var(--color-primary-bg);
  transform: scale(1.2);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.input-label {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--color-text-secondary);
}

.form-textarea {
  width: 100%;
  padding: 11px var(--space-md);
  background: var(--color-surface);
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-base);
  font-family: inherit;
  color: var(--color-text-primary);
  transition: border-color var(--transition-fast);
  resize: vertical;
}

.form-textarea:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-bg);
  outline: none;
}

.tag-grid {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
}
</style>
