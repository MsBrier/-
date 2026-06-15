<template>
  <div class="avatar" :class="[sizeClass, { 'avatar-bordered': bordered }]" :style="{ background: bgColor }">
    <span v-if="!src" class="avatar-emoji">{{ avatar || '😊' }}</span>
    <img v-else :src="src" :alt="alt" class="avatar-img" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { getAvatarColor } from '@/utils/format.js'

const props = defineProps({
  src: { type: String, default: '' },
  avatar: { type: String, default: '' },
  alt: { type: String, default: '' },
  name: { type: String, default: '' },
  size: { type: String, default: 'md' },
  bordered: { type: Boolean, default: false }
})

const sizeClass = computed(() => `avatar-${props.size}`)
const bgColor = computed(() => props.src ? 'transparent' : getAvatarColor(props.name || props.avatar))
</script>

<style scoped>
.avatar {
  display: flex; align-items: center; justify-content: center;
  border-radius: var(--radius-full); flex-shrink: 0; overflow: hidden;
  user-select: none; transition: transform var(--transition-bounce);
}
.avatar:hover { transform: scale(1.08); }

.avatar-sm { width: 32px; height: 32px; font-size: 16px; }
.avatar-md { width: 44px; height: 44px; font-size: 22px; }
.avatar-lg { width: 64px; height: 64px; font-size: 32px; }
.avatar-xl { width: 84px; height: 84px; font-size: 42px; }

.avatar-bordered {
  border: 3px solid var(--color-surface);
  box-shadow: var(--shadow-md);
}

.avatar-emoji { line-height: 1; }
.avatar-img { width: 100%; height: 100%; object-fit: cover; }
</style>
