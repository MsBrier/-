import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { submitPreferences, getCandidates, sendMatchRequest, respondToMatch } from '@/api/match.js'

export const useMatchingStore = defineStore('matching', () => {
  const preferences = ref(null)
  const candidates = ref([])
  const currentIndex = ref(0)
  const requestStatus = ref({})
  const loading = ref(false)
  const error = ref(null)

  const currentCandidate = computed(() => candidates.value[currentIndex.value] || null)
  const hasCandidates = computed(() => candidates.value.length > 0)
  const remainingCount = computed(() => Math.max(0, candidates.value.length - currentIndex.value))

  async function submitPreferencesAction(prefs) {
    loading.value = true
    error.value = null
    try {
      const result = await submitPreferences(prefs)
      preferences.value = result.preferences
      return result
    } catch (err) {
      error.value = err.message || '提交失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchCandidates() {
    loading.value = true
    error.value = null
    try {
      const result = await getCandidates()
      candidates.value = result.candidates
      currentIndex.value = 0
      return result.candidates
    } catch (err) {
      error.value = err.message || '获取匹配列表失败'
      throw err
    } finally {
      loading.value = false
    }
  }

  function nextCard() {
    if (currentIndex.value < candidates.value.length) {
      currentIndex.value++
    }
  }

  function prevCard() {
    if (currentIndex.value > 0) {
      currentIndex.value--
    }
  }

  async function sendRequest(userId) {
    try {
      const result = await sendMatchRequest(userId)
      requestStatus.value = { ...requestStatus.value, [userId]: 'pending' }
      nextCard()
      return result
    } catch (err) {
      error.value = err.message || '发送请求失败'
      throw err
    }
  }

  function pass(userId) {
    requestStatus.value = { ...requestStatus.value, [userId]: 'passed' }
    nextCard()
  }

  async function respondToRequest(requestId, accept) {
    try {
      const result = await respondToMatch(requestId, accept)
      return result
    } catch (err) {
      error.value = err.message || '操作失败'
      throw err
    }
  }

  function reset() {
    preferences.value = null
    candidates.value = []
    currentIndex.value = 0
    requestStatus.value = {}
    loading.value = false
    error.value = null
  }

  return {
    preferences,
    candidates,
    currentIndex,
    requestStatus,
    loading,
    error,
    currentCandidate,
    hasCandidates,
    remainingCount,
    submitPreferencesAction,
    fetchCandidates,
    nextCard,
    prevCard,
    sendRequest,
    pass,
    respondToRequest,
    reset
  }
})
