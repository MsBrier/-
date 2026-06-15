<template>
  <div class="error-wrapper">
    <div class="error-icon">😿</div>
    <p class="error-title">{{ title }}</p>
    <p class="error-message">{{ message }}</p>
    <button v-if="retryText" class="error-btn" @click="$emit('retry')">{{ retryText }}</button>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, default: '加载失败' },
  message: { type: String, default: '请检查网络连接后重试' },
  retryText: { type: String, default: '重新加载' }
})
defineEmits(['retry'])
</script>

<style scoped>
.error-wrapper { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: var(--space-3xl) var(--space-xl); text-align: center; animation: fadeIn 0.3s ease; }
.error-icon { font-size: 56px; margin-bottom: var(--space-lg); animation: float 3s ease-in-out infinite; }
.error-title { font-size: var(--font-size-lg); font-weight: 700; color: var(--color-text-primary); margin-bottom: var(--space-sm); }
.error-message { font-size: var(--font-size-sm); color: var(--color-text-muted); margin-bottom: var(--space-xl); max-width: 260px; line-height: 1.5; }
.error-btn {
  padding: var(--space-sm) var(--space-xl);
  background: linear-gradient(135deg, #F8A5C2, #F0A0B0);
  color: #fff; border-radius: var(--radius-full);
  font-size: var(--font-size-sm); font-weight: 600;
  box-shadow: 0 4px 12px rgba(240, 160, 176, 0.3);
  transition: all var(--transition-bounce);
}
.error-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 18px rgba(240, 160, 176, 0.4); }
</style>
