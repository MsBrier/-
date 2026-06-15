<template>
  <div class="card" :class="{ 'card-clickable': clickable }" @click="clickable && $emit('click')">
    <slot />
  </div>
</template>

<script setup>
defineProps({ clickable: { type: Boolean, default: false } })
defineEmits(['click'])
</script>

<style scoped>
.card {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border-light);
  transition: all var(--transition-bounce);
  animation: cardEnter 0.4s ease both;
}

.card-clickable {
  cursor: pointer;
}

.card-clickable:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.card-clickable:active {
  transform: scale(0.98);
}
</style>
