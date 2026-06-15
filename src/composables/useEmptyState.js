import { computed } from 'vue'

export function useEmptyState(list, isLoading, error) {
  const isEmpty = computed(() =>
    !isLoading.value &&
    !error.value &&
    (!list.value || list.value.length === 0)
  )

  return { isEmpty }
}
