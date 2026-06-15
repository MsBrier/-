<template>
  <div class="empty-wrapper">
    <div class="empty-icon">{{ icon }}</div>
    <p class="empty-title">{{ title }}</p>
    <p v-if="description" class="empty-desc">{{ description }}</p>
    <button v-if="actionText" class="empty-btn" @click="$emit('action')">{{ actionText }}</button>
  </div>
</template>

<script setup>
defineProps({
  icon: { type: String, default: '🌸' },
  title: { type: String, default: '暂无数据' },
  description: { type: String, default: '' },
  actionText: { type: String, default: '' }
})
defineEmits(['action'])
</script>

<style scoped>
.empty-wrapper {
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  padding: var(--space-3xl) var(--space-xl);
  text-align: center;
  animation: fadeIn 0.4s ease;
}
.empty-icon {
  font-size: 56px; margin-bottom: var(--space-lg);
  animation: float 3s ease-in-out infinite;
}
.empty-title {
  font-size: var(--font-size-lg); font-weight: 700;
  color: var(--color-text-primary); margin-bottom: var(--space-sm);
}
.empty-desc {
  font-size: var(--font-size-sm); color: var(--color-text-muted);
  margin-bottom: var(--space-xl); max-width: 260px; line-height: 1.5;
}
.empty-btn {
  padding: var(--space-sm) var(--space-xl);
  background: linear-gradient(135deg, #F8A5C2, #F0A0B0);
  color: #fff; border-radius: var(--radius-full);
  font-size: var(--font-size-sm); font-weight: 600;
  box-shadow: 0 4px 12px rgba(240, 160, 176, 0.3);
  transition: all var(--transition-bounce);
}
.empty-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 18px rgba(240, 160, 176, 0.4); }
</style>
