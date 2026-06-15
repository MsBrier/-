<template>
  <div class="auth-layout">
    <RegisterForm @switch-to-login="$router.replace('/login')" />
  </div>
</template>

<script setup>
import RegisterForm from '@/components/auth/RegisterForm.vue'
</script>

<style scoped>
.auth-layout {
  min-height: 100vh;
}
</style>
