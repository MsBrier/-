<template>
  <button
    class="btn"
    :class="[`btn-${variant}`, `btn-${size}`, { 'btn-block': block, 'btn-loading': loading, 'btn-disabled': disabled }]"
    :disabled="disabled || loading"
  >
    <span v-if="loading" class="btn-spinner"></span>
    <slot />
  </button>
</template>

<script setup>
defineProps({
  variant: { type: String, default: 'primary' },
  size: { type: String, default: 'md' },
  block: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false }
})
</script>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  font-weight: 600;
  white-space: nowrap;
  position: relative;
  overflow: hidden;
  transition: all var(--transition-bounce);
  cursor: pointer;
  user-select: none;
}

.btn-sm { padding: 6px 14px; font-size: var(--font-size-xs); border-radius: var(--radius-md); }
.btn-md { padding: 10px 20px; font-size: var(--font-size-sm); border-radius: var(--radius-lg); }
.btn-lg { padding: 14px 28px; font-size: var(--font-size-base); border-radius: var(--radius-xl); }

.btn-block { width: 100%; }

.btn-primary {
  background: linear-gradient(135deg, #F8A5C2, #F0A0B0);
  color: #fff;
  box-shadow: 0 4px 14px rgba(240, 160, 176, 0.35);
}
.btn-primary:hover:not(.btn-disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(240, 160, 176, 0.45);
}
.btn-primary:active:not(.btn-disabled) {
  transform: translateY(0) scale(0.97);
}

.btn-secondary {
  background: var(--color-primary-bg);
  color: var(--color-primary-dark);
}
.btn-secondary:hover:not(.btn-disabled) {
  background: var(--color-primary-lighter);
  transform: translateY(-1px);
}
.btn-secondary:active:not(.btn-disabled) { transform: scale(0.97); }

.btn-outline {
  background: transparent;
  color: var(--color-primary-dark);
  border: 2px solid var(--color-primary);
}
.btn-outline:hover:not(.btn-disabled) {
  background: var(--color-primary-bg);
  transform: translateY(-1px);
}
.btn-outline:active:not(.btn-disabled) { transform: scale(0.97); }

.btn-danger {
  background: linear-gradient(135deg, #F4A0A0, #E88888);
  color: #fff;
  box-shadow: 0 4px 12px rgba(244, 160, 160, 0.3);
}
.btn-danger:hover:not(.btn-disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(244, 160, 160, 0.4);
}

.btn-ghost {
  background: transparent;
  color: var(--color-text-secondary);
}
.btn-ghost:hover:not(.btn-disabled) {
  background: var(--color-border-light);
}

.btn-disabled { opacity: 0.5; cursor: not-allowed; }
.btn-loading { cursor: wait; }

.btn-spinner {
  width: 16px;
  height: 16px;
  border: 2.5px solid transparent;
  border-top-color: currentColor;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
