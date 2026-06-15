import { ref, onMounted, onUnmounted } from 'vue'

export function useSwipe(elementRef, options = {}) {
  const {
    threshold = 100,
    onSwipeLeft,
    onSwipeRight
  } = options

  const translateX = ref(0)
  const rotate = ref(0)
  const isDragging = ref(false)

  let startX = 0
  let startY = 0
  let currentX = 0

  function handleTouchStart(e) {
    startX = e.touches[0].clientX
    startY = e.touches[0].clientY
    isDragging.value = true
  }

  function handleTouchMove(e) {
    if (!isDragging.value) return
    currentX = e.touches[0].clientX
    const diffX = currentX - startX
    const diffY = e.touches[0].clientY - startY

    // Only track horizontal swipes
    if (Math.abs(diffX) > Math.abs(diffY)) {
      translateX.value = diffX
      rotate.value = diffX * 0.05 // slight rotation
    }
  }

  function handleTouchEnd() {
    if (!isDragging.value) return
    isDragging.value = false

    const diffX = translateX.value

    if (diffX > threshold) {
      // Swipe right - like
      translateX.value = 500
      if (onSwipeRight) onSwipeRight()
    } else if (diffX < -threshold) {
      // Swipe left - pass
      translateX.value = -500
      if (onSwipeLeft) onSwipeLeft()
    } else {
      // Snap back
      translateX.value = 0
      rotate.value = 0
    }
  }

  function attach(el) {
    el.addEventListener('touchstart', handleTouchStart, { passive: true })
    el.addEventListener('touchmove', handleTouchMove, { passive: true })
    el.addEventListener('touchend', handleTouchEnd)
  }

  function detach(el) {
    el.removeEventListener('touchstart', handleTouchStart)
    el.removeEventListener('touchmove', handleTouchMove)
    el.removeEventListener('touchend', handleTouchEnd)
  }

  return {
    translateX,
    rotate,
    isDragging,
    attach,
    detach
  }
}
