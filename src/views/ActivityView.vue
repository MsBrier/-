<template>
  <div class="activity-view">
    <div class="view-header">
      <h2 class="view-title">📋 活动组队</h2>
    </div>
    <div class="filter-tabs">
      <button v-for="f in filters" :key="f.value" class="filter-tab" :class="{ active: activityStore.filter === f.value }" @click="activityStore.setFilter(f.value); fetchActivities()">{{ f.label }}</button>
    </div>

    <BaseLoading v-if="activityStore.loading && activityStore.activities.length === 0" />
    <BaseError v-else-if="activityStore.error && activityStore.activities.length === 0" :message="activityStore.error" @retry="fetchActivities" />
    <BaseEmpty v-else-if="activityStore.filteredActivities.length === 0" icon="📋" title="暂无活动" description="还没有人发起活动，快来创建第一个吧！" action-text="✨ 创建活动" @action="$router.push('/activity/create')" />

    <div v-else class="activity-list">
      <ActivityCard v-for="activity in activityStore.filteredActivities" :key="activity.id" :activity="activity" @click="$router.push(`/activity/${activity.id}`)" />
    </div>

    <button class="fab" data-hearts @click="$router.push('/activity/create')">
      <span class="fab-icon">+</span>
    </button>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useActivityStore } from '@/stores/activity.js'
import ActivityCard from '@/components/activity/ActivityCard.vue'
import BaseLoading from '@/components/common/BaseLoading.vue'
import BaseEmpty from '@/components/common/BaseEmpty.vue'
import BaseError from '@/components/common/BaseError.vue'

const activityStore = useActivityStore()
const filters = [
  { label: '全部', value: 'all' },
  { label: '即将开始', value: 'upcoming' },
  { label: '进行中', value: 'ongoing' },
  { label: '已结束', value: 'completed' }
]

async function fetchActivities() {
  try { await activityStore.fetchActivities() } catch { /* store error */ }
}

onMounted(fetchActivities)
</script>

<style scoped>
.activity-view { min-height: calc(100vh - var(--tab-bar-height) - var(--safe-area-bottom)); padding: var(--space-lg); padding-bottom: 80px; position: relative; }
.view-header { margin-bottom: var(--space-lg); }
.view-title { font-size: var(--font-size-2xl); font-weight: 800; }

.filter-tabs { display: flex; gap: var(--space-sm); margin-bottom: var(--space-lg); overflow-x: auto; scrollbar-width: none; }
.filter-tabs::-webkit-scrollbar { display: none; }
.filter-tab {
  padding: 7px 18px; font-size: var(--font-size-sm); font-weight: 600;
  color: var(--color-text-secondary); background: var(--color-surface);
  border-radius: var(--radius-full); border: 2px solid var(--color-border);
  white-space: nowrap; transition: all var(--transition-bounce);
}
.filter-tab.active {
  background: linear-gradient(135deg, #F8A5C2, #F0A0B0);
  color: #fff; border-color: transparent;
  box-shadow: 0 4px 12px rgba(240, 160, 176, 0.3);
}

.activity-list { display: flex; flex-direction: column; gap: var(--space-md); }

.fab {
  position: fixed;
  bottom: calc(var(--tab-bar-height) + var(--safe-area-bottom) + var(--space-xl));
  right: var(--space-xl);
  width: 56px; height: 56px;
  border-radius: var(--radius-full);
  background: linear-gradient(135deg, #F8A5C2, #F0A0B0);
  color: #fff;
  box-shadow: 0 6px 20px rgba(240, 160, 176, 0.4);
  display: flex; align-items: center; justify-content: center;
  z-index: 50;
  transition: all var(--transition-bounce);
}
.fab:hover { transform: scale(1.12) rotate(90deg); box-shadow: 0 8px 28px rgba(240, 160, 176, 0.5); }
.fab-icon { font-size: 28px; line-height: 1; transition: transform var(--transition-bounce); }
</style>
