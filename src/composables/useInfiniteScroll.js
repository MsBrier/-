import { ref, onMounted, onUnmounted } from 'vue'

export function useInfiniteScroll(loadMore, options = {}) {
  const {
    threshold = 200, // px from bottom to trigger
    immediate = true
  } = options

  const isLoadingMore = ref(false)
  const hasMore = ref(true)
  const sentinelRef = ref(null)

  let observer = null

  function setupObserver() {
    if (!sentinelRef.value) return

    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry.isIntersecting && hasMore.value && !isLoadingMore.value) {
          loadMoreData()
        }
      },
      {
        rootMargin: `0px 0px ${threshold}px 0px`
      }
    )

    observer.observe(sentinelRef.value)
  }

  async function loadMoreData() {
    if (isLoadingMore.value || !hasMore.value) return
    isLoadingMore.value = true
    try {
      await loadMore()
    } catch {
      // error handled by caller
    } finally {
      isLoadingMore.value = false
    }
  }

  function reset() {
    hasMore.value = true
    isLoadingMore.value = false
  }

  function setHasMore(val) {
    hasMore.value = val
  }

  onMounted(() => {
    if (immediate) {
      setupObserver()
    }
  })

  onUnmounted(() => {
    if (observer) {
      observer.disconnect()
    }
  })

  return {
    isLoadingMore,
    hasMore,
    sentinelRef,
    reset,
    setHasMore,
    setupObserver
  }
}
