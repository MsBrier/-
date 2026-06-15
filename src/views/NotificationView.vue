<template>
  <div class="notification-view">
    <div class="view-header">
      <h2 class="view-title">💬 消息通知</h2>
      <button v-if="notificationStore.unreadCount > 0" class="mark-all-btn" @click="handleMarkAllRead">全部已读 ✓</button>
    </div>

    <BaseLoading v-if="notificationStore.loading && notificationStore.notifications.length === 0" />
    <BaseError v-else-if="notificationStore.error && notificationStore.notifications.length === 0" :message="notificationStore.error" @retry="notificationStore.fetchNotifications()" />
    <BaseEmpty v-else-if="notificationStore.notifications.length === 0" icon="💬" title="暂无消息" description="有新的匹配或搭子请求时会通知你哦~" />

    <div v-else class="notification-list">
      <div
        v-for="(notification, index) in notificationStore.notifications"
        :key="notification.id"
        class="notification-item"
        :class="{ unread: !notification.read }"
        :style="{ animationDelay: index * 0.05 + 's' }"
        @click="handleClick(notification)"
      >
        <div class="notification-icon">
          <span>{{ typeIcon(notification.type) }}</span>
        </div>
        <div class="notification-content">
          <div class="notification-header">
            <span class="notification-title">{{ notification.title }}</span>
            <span class="notification-time">{{ formatTime(notification.createdAt) }}</span>
          </div>
          <p class="notification-text">{{ notification.content }}</p>
        </div>
        <div v-if="!notification.read" class="unread-dot"></div>
        <button class="delete-btn" @click.stop="handleDelete(notification.id)">✕</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notification.js'
import { formatTime } from '@/utils/format.js'
import { showToast } from '@/composables/useToast.js'
import BaseLoading from '@/components/common/BaseLoading.vue'
import BaseEmpty from '@/components/common/BaseEmpty.vue'
import BaseError from '@/components/common/BaseError.vue'

const router = useRouter()
const notificationStore = useNotificationStore()

function typeIcon(type) {
  return { match: '✨', buddy_request: '🤝', activity_invite: '📋', system: '📢' }[type] || '🔔'
}

async function handleClick(notification) {
  if (!notification.read) await notificationStore.markOneRead(notification.id)
  if (notification.type === 'match' || notification.type === 'buddy_request') {
    if (notification.relatedId) router.push(`/buddy/${notification.relatedId}`)
  } else if (notification.type === 'activity_invite') {
    if (notification.relatedId) router.push(`/activity/${notification.relatedId}`)
  }
}

async function handleDelete(id) {
  try { await notificationStore.deleteOne(id); showToast('已删除', 'info') } catch { showToast('删除失败', 'error') }
}

async function handleMarkAllRead() {
  try { await notificationStore.markAllAsRead(); showToast('全部已读 ✅', 'success') } catch { showToast('操作失败', 'error') }
}

onMounted(() => notificationStore.fetchNotifications())
</script>

<style scoped>
.notification-view { min-height: calc(100vh - var(--tab-bar-height) - var(--safe-area-bottom)); padding: var(--space-lg); }
.view-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-lg); }
.view-title { font-size: var(--font-size-2xl); font-weight: 800; }
.mark-all-btn { font-size: var(--font-size-sm); color: var(--color-primary-dark); font-weight: 600; padding: 4px 12px; background: var(--color-primary-bg); border-radius: var(--radius-full); transition: all var(--transition-fast); }
.mark-all-btn:hover { background: var(--color-primary-lighter); }

.notification-list { display: flex; flex-direction: column; gap: 2px; background: var(--color-surface); border-radius: var(--radius-lg); overflow: hidden; }

.notification-item {
  display: flex; align-items: flex-start; gap: var(--space-md);
  padding: var(--space-lg); position: relative; cursor: pointer;
  transition: all var(--transition-fast);
  border-bottom: 1px solid var(--color-border-light);
  animation: fadeIn 0.3s ease both;
}
.notification-item:last-child { border-bottom: none; }
.notification-item:active { background: var(--color-border-light); transform: scale(0.99); }
.notification-item.unread { background: var(--color-primary-bg); }

.notification-icon {
  width: 42px; height: 42px; flex-shrink: 0;
  background: var(--color-border-light); border-radius: var(--radius-md);
  display: flex; align-items: center; justify-content: center; font-size: 20px;
}

.notification-content { flex: 1; min-width: 0; }
.notification-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
.notification-title { font-size: var(--font-size-sm); font-weight: 700; }
.notification-time { font-size: var(--font-size-xs); color: var(--color-text-muted); flex-shrink: 0; margin-left: var(--space-sm); }
.notification-text { font-size: var(--font-size-sm); color: var(--color-text-secondary); line-height: 1.4; }

.unread-dot { position: absolute; top: var(--space-lg); right: 36px; width: 8px; height: 8px; border-radius: var(--radius-full); background: var(--color-primary); }

.delete-btn {
  position: absolute; top: var(--space-sm); right: var(--space-sm);
  width: 26px; height: 26px; border-radius: var(--radius-full);
  color: var(--color-text-muted); font-size: 12px;
  display: flex; align-items: center; justify-content: center;
  opacity: 0; transition: all var(--transition-fast);
}
.notification-item:hover .delete-btn { opacity: 1; }
.delete-btn:hover { background: var(--color-danger-light); color: var(--color-danger); }
</style>
