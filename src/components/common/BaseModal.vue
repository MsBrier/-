<template>
  <teleport to="body">
    <transition name="modal">
      <div v-if="modelValue" class="modal-overlay" @click.self="closeOnOverlay && $emit('update:modelValue', false)">
        <div class="modal-content" :style="{ maxWidth: maxWidth }">
          <div v-if="title" class="modal-header">
            <h3 class="modal-title">{{ title }}</h3>
            <button v-if="closable" class="modal-close" @click="$emit('update:modelValue', false)">✕</button>
          </div>
          <div class="modal-body"><slot /></div>
          <div v-if="$slots.footer" class="modal-footer"><slot name="footer" /></div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup>
defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: '' },
  maxWidth: { type: String, default: '360px' },
  closable: { type: Boolean, default: true },
  closeOnOverlay: { type: Boolean, default: true }
})
defineEmits(['update:modelValue'])
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(74, 48, 64, 0.3);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9000;
  padding: var(--space-xl);
}

.modal-content {
  background: var(--color-surface);
  border-radius: var(--radius-2xl);
  width: 100%;
  max-height: 80vh;
  overflow: auto;
  box-shadow: var(--shadow-xl);
  border: 1px solid var(--color-border);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-lg) var(--space-xl);
  border-bottom: 1px solid var(--color-border-light);
}

.modal-title { font-size: var(--font-size-lg); font-weight: 700; color: var(--color-text-primary); }

.modal-close {
  width: 30px; height: 30px;
  display: flex; align-items: center; justify-content: center;
  border-radius: var(--radius-full);
  font-size: 14px; color: var(--color-text-muted);
  transition: all var(--transition-fast);
}
.modal-close:hover { background: var(--color-danger-light); color: var(--color-danger); }

.modal-body { padding: var(--space-xl); }
.modal-footer {
  padding: var(--space-lg) var(--space-xl);
  border-top: 1px solid var(--color-border-light);
  display: flex; gap: var(--space-sm); justify-content: flex-end;
}

.modal-enter-active { animation: fadeIn 0.2s ease; }
.modal-leave-active { animation: fadeOut 0.15s ease; }
.modal-enter-active .modal-content { animation: bounceIn 0.3s ease; }
</style>
