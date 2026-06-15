<template>
  <div class="auth-layout">
    <!-- Decorative floating elements -->
    <div class="auth-decor">
      <span class="decor-float decor-1">🌸</span>
      <span class="decor-float decor-2">🎀</span>
      <span class="decor-float decor-3">💫</span>
      <span class="decor-float decor-4">🩷</span>
      <span class="decor-float decor-5">🌷</span>
      <span class="decor-float decor-6">✨</span>
    </div>

    <!-- Header -->
    <div class="auth-header">
      <div class="auth-logo-wrapper">
        <div class="auth-logo">🐱</div>
        <div class="logo-sparkle">✨</div>
      </div>
      <h1 class="auth-app-name">校园搭子</h1>
      <p class="auth-subtitle">找到你的校园搭子，让大学生活更精彩 💕</p>
    </div>

    <!-- Form card -->
    <div class="auth-card">
      <div class="auth-tabs">
        <button class="auth-tab active">登录</button>
        <button class="auth-tab" @click="$emit('switchToRegister')">注册</button>
      </div>

      <form class="auth-form" @submit.prevent="handleLogin">
        <BaseInput
          v-model="form.phoneOrEmail"
          label="手机号 / 邮箱"
          placeholder="请输入手机号或邮箱"
          :error="errors.phoneOrEmail"
          prefix-icon="📱"
        />

        <BaseInput
          v-model="form.password"
          type="password"
          label="密码"
          placeholder="请输入密码"
          :error="errors.password"
          prefix-icon="🔒"
        />

        <div class="auth-options">
          <label class="remember-me">
            <input type="checkbox" v-model="rememberMe" class="remember-checkbox" />
            <span>记住登录状态</span>
          </label>
        </div>

        <BaseButton
          variant="primary"
          size="lg"
          block
          :loading="loading"
          class="login-btn"
          data-hearts
          @click="handleLogin"
        >
          登 录 💕
        </BaseButton>

        <p v-if="submitError" class="auth-error">{{ submitError }}</p>
      </form>
    </div>

    <p class="auth-footer-text">
      还没有账号？<button class="link-btn" @click="$emit('switchToRegister')">立即注册 ✨</button>
    </p>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import { validatePhoneOrEmail, validatePassword } from '@/utils/validators.js'
import { showToast } from '@/composables/useToast.js'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseButton from '@/components/common/BaseButton.vue'

defineProps({ activeTab: { type: String, default: 'login' } })
defineEmits(['switchToRegister'])

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const form = reactive({ phoneOrEmail: '', password: '' })
const errors = reactive({ phoneOrEmail: '', password: '' })
const rememberMe = ref(false)
const loading = ref(false)
const submitError = ref('')

function validate() {
  errors.phoneOrEmail = validatePhoneOrEmail(form.phoneOrEmail)
  errors.password = validatePassword(form.password)
  return !errors.phoneOrEmail && !errors.password
}

async function handleLogin() {
  submitError.value = ''
  if (!validate()) return
  loading.value = true
  try {
    authStore.setRememberMe(rememberMe.value)
    await authStore.login(form.phoneOrEmail, form.password)
    showToast('登录成功！欢迎回来 🌸', 'success')
    const redirect = route.query.redirect || '/app/match'
    router.replace(redirect)
  } catch (err) {
    submitError.value = err.message || '登录失败，请重试'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-layout {
  min-height: 100vh;
  padding: var(--space-2xl) var(--space-xl);
  padding-top: var(--space-3xl);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #FDE4EC 0%, #FFF0F4 25%, #FFE4D0 50%, #FDE4EC 75%, #FFF5F7 100%);
  background-size: 400% 400%;
  animation: gradientShift 8s ease infinite;
  position: relative;
  overflow: hidden;
}

/* Decorative floating elements */
.auth-decor {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.decor-float {
  position: absolute;
  font-size: 28px;
  animation: float 3s ease-in-out infinite;
  opacity: 0.5;
}

.decor-1 { top: 10%; left: 10%; animation-delay: 0s; }
.decor-2 { top: 20%; right: 15%; animation-delay: 0.5s; font-size: 20px; }
.decor-3 { top: 60%; left: 8%; animation-delay: 1s; font-size: 22px; }
.decor-4 { bottom: 25%; right: 12%; animation-delay: 1.5s; }
.decor-5 { top: 45%; right: 8%; animation-delay: 2s; font-size: 18px; }
.decor-6 { bottom: 15%; left: 20%; animation-delay: 2.5s; font-size: 24px; }

.auth-header {
  text-align: center;
  margin-bottom: var(--space-xl);
  animation: slideDown 0.6s ease;
}

.auth-logo-wrapper {
  position: relative;
  display: inline-block;
  margin-bottom: var(--space-md);
}

.auth-logo {
  font-size: 64px;
  width: 90px;
  height: 90px;
  background: rgba(255,255,255,0.7);
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-md);
  animation: float 3s ease-in-out infinite;
}

.logo-sparkle {
  position: absolute;
  top: -5px;
  right: -5px;
  font-size: 20px;
  animation: sparkle 2s ease-in-out infinite;
}

.auth-app-name {
  font-size: var(--font-size-3xl);
  background: linear-gradient(135deg, #E87DA0, #F0A0B0, #E87DA0);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-weight: 800;
  margin-bottom: var(--space-sm);
}

.auth-subtitle {
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}

.auth-card {
  width: 100%;
  max-width: 400px;
  background: rgba(255,255,255,0.85);
  backdrop-filter: blur(12px);
  border-radius: var(--radius-2xl);
  padding: var(--space-2xl) var(--space-xl);
  box-shadow: var(--shadow-lg);
  border: 1px solid rgba(248,165,194,0.2);
  animation: bounceInUp 0.5s ease;
}

.auth-tabs {
  display: flex;
  margin-bottom: var(--space-xl);
  background: var(--color-primary-bg);
  border-radius: var(--radius-full);
  padding: 3px;
}

.auth-tab {
  flex: 1;
  padding: var(--space-sm) 0;
  font-size: var(--font-size-base);
  font-weight: 600;
  color: var(--color-text-muted);
  text-align: center;
  border-radius: var(--radius-full);
  transition: all var(--transition-bounce);
}

.auth-tab.active {
  background: #fff;
  color: var(--color-primary-dark);
  box-shadow: var(--shadow-sm);
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.auth-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  cursor: pointer;
}

.remember-checkbox {
  accent-color: var(--color-primary);
  width: 16px;
  height: 16px;
}

.login-btn {
  margin-top: var(--space-sm);
}

.auth-error {
  text-align: center;
  font-size: var(--font-size-sm);
  color: var(--color-danger);
  padding: var(--space-sm) var(--space-md);
  background: var(--color-danger-light);
  border-radius: var(--radius-md);
  animation: fadeIn 0.2s ease;
}

.auth-footer-text {
  margin-top: var(--space-xl);
  color: var(--color-text-muted);
  font-size: var(--font-size-sm);
  animation: fadeIn 0.8s ease;
}

.link-btn {
  color: var(--color-primary-dark);
  font-weight: 600;
  font-size: var(--font-size-sm);
}
</style>
