<template>
  <div class="loading-wrapper" :class="{ fullscreen }">
    <div class="spinner">
      <span class="spinner-emoji">🐱</span>
      <div class="spinner-dots">
        <span class="dot"></span>
        <span class="dot"></span>
        <span class="dot"></span>
      </div>
    </div>
    <p v-if="text" class="loading-text">{{ text }}</p>
  </div>
</template>

<script setup>
defineProps({
  text: { type: String, default: '加载中...' },
  fullscreen: { type: Boolean, default: false }
})
</script>

<style scoped>
.loading-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-3xl) var(--space-xl);
  gap: var(--space-lg);
}
.fullscreen {
  position: fixed; inset: 0;
  background: var(--color-bg); z-index: 100;
}
.spinner { display: flex; flex-direction: column; align-items: center; gap: var(--space-md); }
.spinner-emoji { font-size: 40px; animation: float 1.5s ease-in-out infinite; }
.spinner-dots { display: flex; gap: 6px; }
.dot {
  width: 10px; height: 10px;
  border-radius: var(--radius-full);
  background: var(--color-primary);
  animation: pulseSoft 1.2s ease-in-out infinite both;
}
.dot:nth-child(1) { animation-delay: -0.4s; }
.dot:nth-child(2) { animation-delay: -0.2s; }
.dot:nth-child(3) { animation-delay: 0s; }

.loading-text { color: var(--color-text-muted); font-size: var(--font-size-sm); font-weight: 500; }
</style>
