<template>
  <span
    class="tag"
    :class="[`tag-${variant}`, { 'tag-active': active, 'tag-clickable': clickable }]"
  >
    <span v-if="dot" class="tag-dot"></span>
    <slot />
  </span>
</template>

<script setup>
defineProps({
  variant: { type: String, default: 'default' },
  active: { type: Boolean, default: false },
  clickable: { type: Boolean, default: false },
  dot: { type: Boolean, default: false }
})
</script>

<style scoped>
.tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  font-size: var(--font-size-xs);
  font-weight: 600;
  border-radius: var(--radius-full);
  white-space: nowrap;
  transition: all var(--transition-bounce);
  user-select: none;
}

.tag-default {
  background: var(--color-border-light);
  color: var(--color-text-secondary);
}

.tag-primary {
  background: var(--color-primary-bg);
  color: var(--color-primary-dark);
}

.tag-success {
  background: var(--color-success-light);
  color: #5A9E6F;
}

.tag-warning {
  background: var(--color-warning-light);
  color: #C08050;
}

.tag-danger {
  background: var(--color-danger-light);
  color: #D08080;
}

.tag-active {
  background: linear-gradient(135deg, #F8A5C2, #F0A0B0);
  color: #fff;
  box-shadow: 0 2px 8px rgba(240, 160, 176, 0.3);
}

.tag-clickable {
  cursor: pointer;
}

.tag-clickable:hover:not(.tag-active) {
  background: var(--color-primary-lighter);
  transform: translateY(-1px);
}

.tag-clickable:active { transform: scale(0.95); }

.tag-dot {
  width: 6px;
  height: 6px;
  border-radius: var(--radius-full);
  background: currentColor;
}
</style>
