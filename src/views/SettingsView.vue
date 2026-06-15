<template>
  <div class="settings-view">
    <div class="detail-nav">
      <button class="nav-back" @click="$router.back()">← 返回</button>
      <h3 class="nav-title">设置</h3>
      <div class="nav-placeholder"></div>
    </div>

    <div class="settings-section">
      <h4 class="section-title">通知设置</h4>
      <div class="setting-item">
        <div class="setting-info">
          <span class="setting-label">匹配通知</span>
          <span class="setting-desc">有人与你匹配时通知</span>
        </div>
        <label class="toggle">
          <input type="checkbox" v-model="settings.matchNotification" />
          <span class="toggle-slider"></span>
        </label>
      </div>
      <div class="setting-item">
        <div class="setting-info">
          <span class="setting-label">搭子请求</span>
          <span class="setting-desc">收到搭子请求时通知</span>
        </div>
        <label class="toggle">
          <input type="checkbox" v-model="settings.buddyRequestNotification" />
          <span class="toggle-slider"></span>
        </label>
      </div>
      <div class="setting-item">
        <div class="setting-info">
          <span class="setting-label">活动通知</span>
          <span class="setting-desc">活动相关通知</span>
        </div>
        <label class="toggle">
          <input type="checkbox" v-model="settings.activityNotification" />
          <span class="toggle-slider"></span>
        </label>
      </div>
      <div class="setting-item">
        <div class="setting-info">
          <span class="setting-label">系统消息</span>
          <span class="setting-desc">平台公告和系统消息</span>
        </div>
        <label class="toggle">
          <input type="checkbox" v-model="settings.systemNotification" />
          <span class="toggle-slider"></span>
        </label>
      </div>
    </div>

    <div class="settings-section">
      <h4 class="section-title">隐私设置</h4>
      <div class="setting-item">
        <div class="setting-info">
          <span class="setting-label">对搭子可见联系方式</span>
          <span class="setting-desc">成为搭子后对方可查看你的联系方式</span>
        </div>
        <label class="toggle">
          <input type="checkbox" v-model="settings.showContact" />
          <span class="toggle-slider"></span>
        </label>
      </div>
    </div>

    <div class="settings-section">
      <h4 class="section-title">关于</h4>
      <div class="setting-item">
        <span class="setting-label">版本</span>
        <span class="setting-value">v1.0.0</span>
      </div>
      <button class="setting-item clickable">
        <span class="setting-label">清除缓存</span>
        <span class="setting-arrow">›</span>
      </button>
    </div>

    <p class="settings-note" v-if="saved">✅ 设置已自动保存</p>
  </div>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { useUserStore } from '@/stores/user.js'

const userStore = useUserStore()

const settings = reactive({
  matchNotification: true,
  buddyRequestNotification: true,
  activityNotification: true,
  systemNotification: true,
  showContact: true
})

const saved = ref(false)
let saveTimer = null

watch(settings, () => {
  saved.value = true
  clearTimeout(saveTimer)
  saveTimer = setTimeout(async () => {
    try {
      await userStore.updateSettingsAction({ ...settings })
      saved.value = true
      setTimeout(() => { saved.value = false }, 2000)
    } catch {
      // silent
    }
  }, 500)
}, { deep: true })
</script>

<style scoped>
.settings-view {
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

.settings-section {
  background: var(--color-surface);
  margin-top: var(--space-md);
}

.section-title {
  font-size: var(--font-size-xs);
  font-weight: 600;
  color: var(--color-text-muted);
  text-transform: uppercase;
  padding: var(--space-lg) var(--space-lg) var(--space-sm);
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-md) var(--space-lg);
  border-bottom: 1px solid var(--color-border-light);
  width: 100%;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-item.clickable {
  cursor: pointer;
  transition: background var(--transition-fast);
}

.setting-item.clickable:active {
  background: var(--color-border-light);
}

.setting-info {
  display: flex;
  flex-direction: column;
}

.setting-label {
  font-size: var(--font-size-base);
  font-weight: 500;
}

.setting-desc {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
}

.setting-value {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}

.setting-arrow {
  font-size: var(--font-size-xl);
  color: var(--color-text-muted);
}

/* Toggle switch */
.toggle {
  position: relative;
  width: 48px;
  height: 28px;
  flex-shrink: 0;
}

.toggle input {
  opacity: 0;
  width: 0;
  height: 0;
}

.toggle-slider {
  position: absolute;
  inset: 0;
  background: var(--color-border);
  border-radius: var(--radius-full);
  cursor: pointer;
  transition: background var(--transition-fast);
}

.toggle-slider::before {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 22px;
  height: 22px;
  background: #fff;
  border-radius: var(--radius-full);
  transition: transform var(--transition-fast);
  box-shadow: var(--shadow-sm);
}

.toggle input:checked + .toggle-slider {
  background: var(--color-primary);
}

.toggle input:checked + .toggle-slider::before {
  transform: translateX(20px);
}

.settings-note {
  text-align: center;
  padding: var(--space-xl);
  font-size: var(--font-size-sm);
  color: var(--color-success);
}
</style>
