<template>
  <BaseCard clickable @click="$emit('click')">
    <div class="buddy-card-inner">
      <BaseAvatar :avatar="buddy.avatar" :name="buddy.nickname" size="lg" />
      <div class="buddy-info">
        <div class="buddy-name-row">
          <h4 class="buddy-name">{{ buddy.nickname }}</h4>
        </div>
        <p class="buddy-bio line-clamp-2">{{ buddy.bio }}</p>
        <div class="buddy-tags">
          <BaseTag v-for="tag in (buddy.interests || []).slice(0, 3)" :key="tag" variant="primary">{{ tag }}</BaseTag>
        </div>
      </div>
      <BaseButton variant="primary" size="sm" data-hearts @click.stop="$emit('request', buddy)">
        💕 搭一下
      </BaseButton>
    </div>
  </BaseCard>
</template>

<script setup>
import BaseCard from '@/components/common/BaseCard.vue'
import BaseAvatar from '@/components/common/BaseAvatar.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import BaseButton from '@/components/common/BaseButton.vue'
defineProps({ buddy: { type: Object, required: true } })
defineEmits(['click', 'request'])
</script>

<style scoped>
.buddy-card-inner { display: flex; align-items: center; gap: var(--space-md); }
.buddy-info { flex: 1; min-width: 0; }
.buddy-name-row { display: flex; align-items: center; gap: var(--space-sm); margin-bottom: 4px; }
.buddy-name { font-size: var(--font-size-base); font-weight: 700; }
.buddy-bio { font-size: var(--font-size-xs); color: var(--color-text-muted); margin-bottom: 6px; }
.buddy-tags { display: flex; flex-wrap: wrap; gap: 4px; }
</style>
