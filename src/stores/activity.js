import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getActivities, getActivityDetail, createActivity, joinActivity, leaveActivity } from '@/api/activity.js'

export const useActivityStore = defineStore('activity', () => {
  const activities = ref([])
  const currentActivity = ref(null)
  const filter = ref('all')
  const loading = ref(false)
  const error = ref(null)

  const filteredActivities = computed(() => {
    if (filter.value === 'all') return activities.value
    return activities.value.filter(a => a.status === filter.value)
  })

  async function fetchActivities(params = {}) {
    loading.value = true
    error.value = null
    try {
      const result = await getActivities({ status: filter.value === 'all' ? undefined : filter.value, ...params })
      activities.value = result.activities
      return result
    } catch (err) {
      error.value = err.message || '获取活动列表失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchActivityDetail(id) {
    loading.value = true
    error.value = null
    try {
      const result = await getActivityDetail(id)
      currentActivity.value = result.activity
      return result.activity
    } catch (err) {
      error.value = err.message || '获取活动详情失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function createNewActivity(data) {
    loading.value = true
    error.value = null
    try {
      const result = await createActivity(data)
      activities.value.unshift(result.activity)
      return result.activity
    } catch (err) {
      error.value = err.message || '创建活动失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function joinActivityAction(id) {
    try {
      const result = await joinActivity(id)
      // Update local state
      const idx = activities.value.findIndex(a => a.id === id)
      if (idx !== -1) {
        activities.value[idx] = result.activity
      }
      if (currentActivity.value?.id === id) {
        currentActivity.value = result.activity
      }
      return result.activity
    } catch (err) {
      error.value = err.message || '加入活动失败'
      throw err
    }
  }

  async function leaveActivityAction(id) {
    try {
      const result = await leaveActivity(id)
      const idx = activities.value.findIndex(a => a.id === id)
      if (idx !== -1) {
        activities.value[idx] = result.activity
      }
      if (currentActivity.value?.id === id) {
        currentActivity.value = result.activity
      }
      return result.activity
    } catch (err) {
      error.value = err.message || '退出活动失败'
      throw err
    }
  }

  function setFilter(f) {
    filter.value = f
  }

  function reset() {
    activities.value = []
    currentActivity.value = null
    filter.value = 'all'
    loading.value = false
    error.value = null
  }

  return {
    activities,
    currentActivity,
    filter,
    loading,
    error,
    filteredActivities,
    fetchActivities,
    fetchActivityDetail,
    createNewActivity,
    joinActivityAction,
    leaveActivityAction,
    setFilter,
    reset
  }
})
