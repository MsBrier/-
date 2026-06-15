<template>
  <div class="auth-layout">
    <!-- Auth forms -->
    <LoginForm
      v-if="activeTab === 'login'"
      @switch-to-register="activeTab = 'register'"
    />
    <RegisterForm
      v-else
      @switch-to-login="activeTab = 'login'"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import LoginForm from '@/components/auth/LoginForm.vue'
import RegisterForm from '@/components/auth/RegisterForm.vue'

const activeTab = ref('login')
</script>

<style scoped>
.auth-layout {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-xl);
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
</style>
