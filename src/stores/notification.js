import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getNotifications, getUnreadCount, markAsRead, markAllRead, deleteNotification } from '@/api/notification.js'

export const useNotificationStore = defineStore('notification', () => {
  const notifications = ref([])
  const unreadCount = ref(0)
  const loading = ref(false)
  const error = ref(null)

  const unreadNotifications = computed(() => notifications.value.filter(n => !n.read))
  const readNotifications = computed(() => notifications.value.filter(n => n.read))

  async function fetchNotifications() {
    loading.value = true
    error.value = null
    try {
      const result = await getNotifications()
      notifications.value = result.notifications
      unreadCount.value = result.unreadCount
      return result
    } catch (err) {
      error.value = err.message || '获取通知失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchUnreadCount() {
    try {
      const result = await getUnreadCount()
      unreadCount.value = result.count
      return result.count
    } catch {
      // silent fail for polling
    }
  }

  async function markOneRead(id) {
    try {
      await markAsRead(id)
      const notification = notifications.value.find(n => n.id === id)
      if (notification && !notification.read) {
        notification.read = true
        unreadCount.value = Math.max(0, unreadCount.value - 1)
      }
    } catch (err) {
      error.value = err.message || '标记已读失败'
      throw err
    }
  }

  async function markAllAsRead() {
    try {
      await markAllRead()
      notifications.value.forEach(n => { n.read = true })
      unreadCount.value = 0
    } catch (err) {
      error.value = err.message || '操作失败'
      throw err
    }
  }

  async function deleteOne(id) {
    try {
      await deleteNotification(id)
      const idx = notifications.value.findIndex(n => n.id === id)
      if (idx !== -1) {
        const wasUnread = !notifications.value[idx].read
        notifications.value.splice(idx, 1)
        if (wasUnread) {
          unreadCount.value = Math.max(0, unreadCount.value - 1)
        }
      }
    } catch (err) {
      error.value = err.message || '删除失败'
      throw err
    }
  }

  function reset() {
    notifications.value = []
    unreadCount.value = 0
    loading.value = false
    error.value = null
  }

  return {
    notifications,
    unreadCount,
    loading,
    error,
    unreadNotifications,
    readNotifications,
    fetchNotifications,
    fetchUnreadCount,
    markOneRead,
    markAllAsRead,
    deleteOne,
    reset
  }
})
