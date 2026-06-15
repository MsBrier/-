<template>
  <span v-if="count > 0" class="badge" :class="{ 'badge-dot': dot }">
    <template v-if="!dot">{{ count > max ? max + '+' : count }}</template>
  </span>
</template>

<script setup>
defineProps({
  count: { type: Number, default: 0 },
  max: { type: Number, default: 99 },
  dot: { type: Boolean, default: false }
})
</script>

<style scoped>
.badge {
  position: absolute;
  top: -4px; right: -8px;
  min-width: 18px; height: 18px;
  padding: 0 5px;
  background: linear-gradient(135deg, #F4A0A0, #E88888);
  color: #fff;
  font-size: 10px; font-weight: 700;
  line-height: 18px; text-align: center;
  border-radius: var(--radius-full);
  border: 2px solid var(--color-surface);
  animation: bounceIn 0.35s ease;
  box-shadow: 0 2px 6px rgba(244, 160, 160, 0.3);
}
.badge-dot {
  min-width: 8px; width: 8px; height: 8px;
  padding: 0; top: 0; right: -2px;
}
</style>
