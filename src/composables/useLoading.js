import { ref } from 'vue'

export function useLoading() {
  const isLoading = ref(false)
  const loadError = ref(null)

  async function withLoading(asyncFn) {
    isLoading.value = true
    loadError.value = null
    try {
      return await asyncFn()
    } catch (err) {
      loadError.value = err.message || '操作失败'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  function clearError() {
    loadError.value = null
  }

  return {
    isLoading,
    loadError,
    withLoading,
    clearError
  }
}
