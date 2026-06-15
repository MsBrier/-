import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getProfile, updateProfile, getBuddies, getMatchHistory, getMyActivities, updateSettings } from '@/api/user.js'
import { useAuthStore } from './auth.js'

export const useUserStore = defineStore('user', () => {
  const profile = ref(null)
  const buddies = ref([])
  const matchHistory = ref([])
  const myCreatedActivities = ref([])
  const myJoinedActivities = ref([])
  const loading = ref(false)
  const error = ref(null)

  async function fetchProfile() {
    loading.value = true
    error.value = null
    try {
      const result = await getProfile()
      profile.value = result.profile
      // Sync to auth store
      const authStore = useAuthStore()
      authStore.persistUser(result.profile)
      return result.profile
    } catch (err) {
      error.value = err.message || '获取个人信息失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function updateProfileAction(data) {
    loading.value = true
    error.value = null
    try {
      const result = await updateProfile(data)
      profile.value = result.profile
      const authStore = useAuthStore()
      authStore.persistUser(result.profile)
      return result.profile
    } catch (err) {
      error.value = err.message || '更新个人信息失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchBuddies() {
    try {
      const result = await getBuddies()
      buddies.value = result.buddies
      return result.buddies
    } catch (err) {
      error.value = err.message || '获取搭子列表失败'
      throw err
    }
  }

  async function fetchMatchHistory() {
    try {
      const result = await getMatchHistory()
      matchHistory.value = result.matches
      return result.matches
    } catch (err) {
      error.value = err.message || '获取匹配记录失败'
      throw err
    }
  }

  async function fetchMyActivities() {
    try {
      const [created, joined] = await Promise.all([
        getMyActivities('created'),
        getMyActivities('joined')
      ])
      myCreatedActivities.value = created.activities
      myJoinedActivities.value = joined.activities
    } catch (err) {
      error.value = err.message || '获取我的活动失败'
      throw err
    }
  }

  async function updateSettingsAction(data) {
    try {
      await updateSettings(data)
      return data
    } catch (err) {
      error.value = err.message || '保存设置失败'
      throw err
    }
  }

  function reset() {
    profile.value = null
    buddies.value = []
    matchHistory.value = []
    myCreatedActivities.value = []
    myJoinedActivities.value = []
    loading.value = false
    error.value = null
  }

  return {
    profile,
    buddies,
    matchHistory,
    myCreatedActivities,
    myJoinedActivities,
    loading,
    error,
    fetchProfile,
    updateProfileAction,
    fetchBuddies,
    fetchMatchHistory,
    fetchMyActivities,
    updateSettingsAction,
    reset
  }
})
