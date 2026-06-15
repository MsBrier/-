<template>
  <div class="notfound-view">
    <div class="notfound-content">
      <div class="notfound-icon">🔮</div>
      <h1 class="notfound-code">404</h1>
      <p class="notfound-text">页面走丢了...</p>
      <BaseButton variant="primary" size="lg" @click="$router.replace('/app/match')">
        返回首页
      </BaseButton>
    </div>
  </div>
</template>

<script setup>
import BaseButton from '@/components/common/BaseButton.vue'
</script>

<style scoped>
.notfound-view {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg);
}

.notfound-content {
  text-align: center;
}

.notfound-icon {
  font-size: 80px;
  margin-bottom: var(--space-lg);
}

.notfound-code {
  font-size: 72px;
  font-weight: 800;
  color: var(--color-primary);
  margin-bottom: var(--space-sm);
}

.notfound-text {
  font-size: var(--font-size-lg);
  color: var(--color-text-muted);
  margin-bottom: var(--space-2xl);
}
</style>
