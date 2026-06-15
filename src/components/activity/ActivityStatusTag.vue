<template>
  <BaseTag :variant="statusVariant" :dot="status === 'upcoming'">{{ statusText }}</BaseTag>
</template>

<script setup>
import { computed } from 'vue'
import BaseTag from '@/components/common/BaseTag.vue'

const props = defineProps({ status: { type: String, required: true } })

const statusMap = {
  upcoming: { text: '即将开始', variant: 'primary' },
  ongoing: { text: '进行中', variant: 'success' },
  completed: { text: '已结束', variant: 'default' }
}

const statusText = computed(() => statusMap[props.status]?.text || props.status)
const statusVariant = computed(() => statusMap[props.status]?.variant || 'default')
</script>
