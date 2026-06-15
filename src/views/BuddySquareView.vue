<template>
  <div class="buddy-view">
    <div class="view-header">
      <h2 class="view-title">👥 搭子广场</h2>
    </div>
    <div class="search-bar">
      <span class="search-icon">🔍</span>
      <input v-model="keyword" class="search-input" placeholder="搜索昵称或兴趣..." @input="onSearchInput" />
    </div>
    <div class="filter-scroll">
      <BaseTag :active="!activeCategory" :clickable="true" @click="setCategory('')">全部</BaseTag>
      <BaseTag v-for="cat in categories" :key="cat" :active="activeCategory === cat" :clickable="true" variant="primary" @click="setCategory(cat)">{{ cat }}</BaseTag>
    </div>

    <BaseLoading v-if="loading && buddyList.length === 0" />
    <BaseError v-else-if="error && buddyList.length === 0" :message="error" @retry="fetchData" />
    <BaseEmpty v-else-if="buddyList.length === 0" icon="🔎" title="没有找到匹配的搭子" :description="activeCategory || keyword ? '试试调整筛选条件' : '当前还没有人在找搭子'" :action-text="activeCategory || keyword ? '清除筛选' : ''" @action="resetFilters" />

    <div v-else class="buddy-list">
      <BuddyCard v-for="buddy in buddyList" :key="buddy.id" :buddy="buddy" @click="goDetail(buddy.id)" @request="handleBuddyRequest(buddy)" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getSquareBuddies, sendBuddyRequest } from '@/api/buddy.js'
import { useLoading } from '@/composables/useLoading.js'
import { showToast } from '@/composables/useToast.js'
import BuddyCard from '@/components/buddy/BuddyCard.vue'
import BaseTag from '@/components/common/BaseTag.vue'
import BaseLoading from '@/components/common/BaseLoading.vue'
import BaseEmpty from '@/components/common/BaseEmpty.vue'
import BaseError from '@/components/common/BaseError.vue'

const router = useRouter()
const { isLoading: loading, loadError: error, withLoading } = useLoading()
const buddyList = ref([])
const categories = ref([])
const activeCategory = ref('')
const keyword = ref('')
let searchTimer = null

function onSearchInput() { clearTimeout(searchTimer); searchTimer = setTimeout(fetchData, 300) }
function setCategory(cat) { activeCategory.value = cat; fetchData() }
function resetFilters() { activeCategory.value = ''; keyword.value = ''; fetchData() }

async function fetchData() {
  try {
    await withLoading(async () => {
      const params = {}
      if (activeCategory.value) params.category = activeCategory.value
      if (keyword.value.trim()) params.keyword = keyword.value.trim()
      const result = await getSquareBuddies(params)
      buddyList.value = result.buddies
      if (result.categories) categories.value = result.categories
    })
  } catch { /* error via loadError */ }
}

function goDetail(id) { router.push(`/buddy/${id}`) }

async function handleBuddyRequest(buddy) {
  try {
    await sendBuddyRequest(buddy.id)
    showToast(`已向 ${buddy.nickname} 发送搭子请求 💌`, 'success')
    buddyList.value = buddyList.value.filter(b => b.id !== buddy.id)
  } catch (err) { showToast(err.message || '发送失败', 'error') }
}

onMounted(fetchData)
</script>

<style scoped>
.buddy-view { min-height: calc(100vh - var(--tab-bar-height) - var(--safe-area-bottom)); padding: var(--space-lg); }
.view-header { margin-bottom: var(--space-lg); }
.view-title { font-size: var(--font-size-2xl); font-weight: 800; }

.search-bar {
  display: flex; align-items: center; gap: var(--space-sm);
  background: var(--color-surface); border: 2px solid var(--color-border);
  border-radius: var(--radius-lg); padding: 10px var(--space-md);
  margin-bottom: var(--space-md);
  transition: border-color var(--transition-fast);
}
.search-bar:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 4px var(--color-primary-bg); }
.search-icon { font-size: var(--font-size-lg); }
.search-input { flex: 1; font-size: var(--font-size-base); background: none; border: none; outline: none; }

.filter-scroll { display: flex; gap: var(--space-sm); overflow-x: auto; padding-bottom: var(--space-sm); margin-bottom: var(--space-lg); scrollbar-width: none; }
.filter-scroll::-webkit-scrollbar { display: none; }
.buddy-list { display: flex; flex-direction: column; gap: var(--space-md); }
</style>
