<template>
  <BaseCard clickable @click="$emit('click')">
    <div class="activity-card-inner">
      <div class="activity-top">
        <div class="activity-creator">
          <BaseAvatar :avatar="activity.createdBy?.avatar" :name="activity.createdBy?.nickname" size="sm" />
          <span class="creator-name">{{ activity.createdBy?.nickname }}</span>
        </div>
        <ActivityStatusTag :status="activity.status" />
      </div>
      <h4 class="activity-title">{{ activity.title }}</h4>
      <p class="activity-desc line-clamp-2">{{ activity.description }}</p>
      <div class="activity-meta">
        <div class="meta-row">
          <span class="meta-item">🕐 {{ formatDate(activity.time) }}</span>
          <span class="meta-item">📍 {{ activity.location }}</span>
        </div>
        <div class="meta-row">
          <span class="meta-item">👥 {{ activity.currentParticipants }}/{{ activity.maxParticipants }} 人</span>
        </div>
      </div>
      <div v-if="activity.tags?.length" class="activity-tags">
        <BaseTag v-for="tag in activity.tags" :key="tag" variant="primary">{{ tag }}</BaseTag>
      </div>
      <div class="participants-row">
        <BaseAvatar v-for="(p, i) in activity.participants?.slice(0, 5)" :key="p.id" :avatar="p.avatar" :name="p.nickname" size="sm" :style="{ marginLeft: i > 0 ? '-8px' : '0' }" bordered />
        <span v-if="activity.participants?.length > 5" class="more-participants">+{{ activity.participants.length - 5 }}</span>
      </div>
    </div>
  </BaseCard>
</template>

<script setup>
import { formatDate } from '@/utils/format.js'
import BaseCard from '@/components/common/BaseCard.vue'
import BaseAvatar from '@/components/common/BaseAvatar.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import ActivityStatusTag from './ActivityStatusTag.vue'
defineProps({ activity: { type: Object, required: true } })
defineEmits(['click'])
</script>

<style scoped>
.activity-card-inner { display: flex; flex-direction: column; gap: var(--space-sm); }
.activity-top { display: flex; align-items: center; justify-content: space-between; }
.activity-creator { display: flex; align-items: center; gap: var(--space-sm); }
.creator-name { font-size: var(--font-size-xs); color: var(--color-text-muted); font-weight: 500; }
.activity-title { font-size: var(--font-size-base); font-weight: 700; }
.activity-desc { font-size: var(--font-size-sm); color: var(--color-text-secondary); }
.activity-meta { display: flex; flex-direction: column; gap: 4px; }
.meta-row { display: flex; gap: var(--space-lg); flex-wrap: wrap; }
.meta-item { font-size: var(--font-size-xs); color: var(--color-text-muted); }
.activity-tags { display: flex; flex-wrap: wrap; gap: var(--space-xs); }
.participants-row { display: flex; align-items: center; padding-top: var(--space-sm); border-top: 1px solid var(--color-border-light); }
.more-participants { font-size: var(--font-size-xs); color: var(--color-text-muted); margin-left: var(--space-sm); font-weight: 600; }
</style>
