<template>
  <teleport to="body">
    <div class="toast-container">
      <transition-group name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="toast-item"
          :class="'toast-' + toast.type"
        >
          <span class="toast-icon">{{ typeIcon(toast.type) }}</span>
          <span class="toast-message">{{ toast.message }}</span>
        </div>
      </transition-group>
    </div>
  </teleport>
</template>

<script setup>
import { getToasts } from '@/composables/useToast.js'
const toasts = getToasts()
function typeIcon(type) {
  const icons = { success: '✓', error: '✕', info: '💡', warning: '⚠' }
  return icons[type] || icons.info
}
</script>

<style scoped>
.toast-container {
  position: fixed;
  top: calc(var(--safe-area-top) + var(--space-lg));
  left: 50%;
  transform: translateX(-50%);
  z-index: 10000;
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  pointer-events: none;
  width: calc(100% - var(--space-2xl) * 2);
  max-width: 400px;
}

.toast-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-md) var(--space-lg);
  background: rgba(255,255,255,0.95);
  backdrop-filter: blur(12px);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  pointer-events: auto;
  font-size: var(--font-size-sm);
  border: 1px solid var(--color-border);
}

.toast-icon {
  flex-shrink: 0;
  width: 22px;
  height: 22px;
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
}

.toast-success .toast-icon { background: var(--color-success); }
.toast-error .toast-icon { background: var(--color-danger); }
.toast-info .toast-icon { background: var(--color-info); }
.toast-warning .toast-icon { background: var(--color-warning); }

.toast-message { color: var(--color-text-primary); line-height: 1.4; font-weight: 500; }

.toast-enter-active { animation: toastSlideIn 0.35s ease; }
.toast-leave-active { animation: toastSlideOut 0.25s ease; }
</style>
