<template>
  <div class="tab-layout">
    <div class="tab-content" :style="{ paddingBottom: tabBarHeight }">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" />
        </transition>
      </router-view>
    </div>

    <nav class="tab-bar safe-bottom">
      <router-link
        v-for="tab in tabs"
        :key="tab.name"
        :to="tab.path"
        class="tab-item"
        :class="{ active: isActive(tab.name) }"
      >
        <span class="tab-icon" :class="{ 'tab-bounce': isActive(tab.name) }">{{ tab.icon }}</span>
        <span class="tab-label">{{ tab.label }}</span>
        <BaseBadge
          v-if="tab.name === 'Notification' && unreadCount > 0"
          :count="unreadCount"
          class="tab-badge"
        />
      </router-link>
    </nav>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { useNotificationStore } from '@/stores/notification.js'
import BaseBadge from '@/components/common/BaseBadge.vue'

const route = useRoute()
const notificationStore = useNotificationStore()
const tabBarHeight = 'calc(var(--tab-bar-height) + var(--safe-area-bottom))'

const tabs = [
  { name: 'Match', path: '/app/match', icon: '✨', label: '智能匹配' },
  { name: 'BuddySquare', path: '/app/square', icon: '👥', label: '搭子广场' },
  { name: 'Activity', path: '/app/activity', icon: '📋', label: '活动组队' },
  { name: 'Notification', path: '/app/notification', icon: '💬', label: '消息' },
  { name: 'Profile', path: '/app/profile', icon: '👤', label: '我的' }
]

const unreadCount = computed(() => notificationStore.unreadCount)

function isActive(name) { return route.name === name }

let pollTimer = null
onMounted(() => {
  notificationStore.fetchUnreadCount()
  pollTimer = setInterval(() => notificationStore.fetchUnreadCount(), 30000)
})
onUnmounted(() => { if (pollTimer) clearInterval(pollTimer) })
</script>

<style scoped>
.tab-layout {
  position: relative;
  min-height: 100vh;
  background: var(--color-bg);
}

.tab-content {
  animation: fadeIn 0.25s ease;
}

.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: var(--tab-bar-height);
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(16px);
  border-top: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-around;
  z-index: 100;
  padding-bottom: var(--safe-area-bottom);
}

.tab-item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: var(--space-xs) 0;
  color: var(--color-text-muted);
  text-decoration: none;
  transition: all var(--transition-bounce);
  flex: 1;
  min-width: 0;
}

.tab-item.active {
  color: var(--color-primary-dark);
}

.tab-icon {
  font-size: 22px;
  line-height: 1;
  transition: transform var(--transition-bounce);
}

.tab-item.active .tab-icon {
  transform: scale(1.15);
}

.tab-bounce {
  animation: tabBounce 0.4s ease;
}

.tab-label {
  font-size: 10px;
  font-weight: 600;
}

.tab-badge {
  position: absolute;
  top: 0;
  right: calc(50% - 22px);
}
</style>
