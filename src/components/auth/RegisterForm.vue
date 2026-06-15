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

    <div class="auth-header">
      <div class="auth-logo-wrapper">
        <div class="auth-logo">🐱</div>
        <div class="logo-sparkle">✨</div>
      </div>
      <h1 class="auth-app-name">校园搭子</h1>
      <p class="auth-subtitle">加入我们，找到你的校园搭子 💕</p>
    </div>

    <div class="auth-card">
      <div class="auth-tabs">
        <button class="auth-tab" @click="$emit('switchToLogin')">登录</button>
        <button class="auth-tab active">注册</button>
      </div>

      <form class="auth-form" @submit.prevent="handleRegister">
        <BaseInput
          v-model="form.phoneOrEmail"
          label="手机号 / 邮箱"
          placeholder="请输入手机号或邮箱"
          :error="errors.phoneOrEmail"
          prefix-icon="📱"
        />

        <BaseInput
          v-model="form.code"
          label="验证码"
          placeholder="请输入验证码"
          :error="errors.code"
          prefix-icon="🔑"
        >
          <template #suffix>
            <button
              type="button"
              class="code-btn"
              :class="{ disabled: countdown > 0 }"
              :disabled="countdown > 0"
              @click="sendCode"
            >
              {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
            </button>
          </template>
        </BaseInput>

        <BaseInput
          v-model="form.password"
          type="password"
          label="设置密码"
          placeholder="6-20位密码"
          :error="errors.password"
          prefix-icon="🔒"
          hint="验证码默认为 1234（开发环境）"
        />

        <BaseButton
          variant="primary"
          size="lg"
          block
          :loading="loading"
          data-hearts
          @click="handleRegister"
        >
          注 册 💕
        </BaseButton>

        <p v-if="submitError" class="auth-error">{{ submitError }}</p>
      </form>
    </div>

    <p class="auth-footer-text">
      已有账号？<button class="link-btn" @click="$emit('switchToLogin')">立即登录 ✨</button>
    </p>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import { sendCode as apiSendCode } from '@/api/auth.js'
import { validatePhoneOrEmail, validatePassword, validateCode } from '@/utils/validators.js'
import { showToast } from '@/composables/useToast.js'
import BaseInput from '@/components/common/BaseInput.vue'
import BaseButton from '@/components/common/BaseButton.vue'

defineProps({ activeTab: { type: String, default: 'register' } })
defineEmits(['switchToLogin'])

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const form = reactive({ phoneOrEmail: '', code: '', password: '' })
const errors = reactive({ phoneOrEmail: '', code: '', password: '' })
const loading = ref(false)
const submitError = ref('')
const countdown = ref(0)

function validate() {
  errors.phoneOrEmail = validatePhoneOrEmail(form.phoneOrEmail)
  errors.code = validateCode(form.code)
  errors.password = validatePassword(form.password)
  return !errors.phoneOrEmail && !errors.code && !errors.password
}

async function sendCode() {
  const isPhone = /^1[3-9]\d{9}$/.test(form.phoneOrEmail)
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.phoneOrEmail)
  if (!isPhone && !isEmail) {
    errors.phoneOrEmail = '请先输入正确的手机号或邮箱'
    return
  }
  errors.phoneOrEmail = ''
  try {
    const data = isPhone ? { phone: form.phoneOrEmail } : { email: form.phoneOrEmail }
    await apiSendCode(data)
    showToast('验证码已发送（1234）💌', 'success')
    countdown.value = 60
    const timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) clearInterval(timer)
    }, 1000)
  } catch (err) {
    showToast(err.message || '发送失败', 'error')
  }
}

async function handleRegister() {
  submitError.value = ''
  if (!validate()) return
  loading.value = true
  const isPhone = /^1[3-9]\d{9}$/.test(form.phoneOrEmail)
  const payload = {
    [isPhone ? 'phone' : 'email']: form.phoneOrEmail,
    code: form.code,
    password: form.password
  }
  try {
    authStore.setRememberMe(false)
    await authStore.register(payload)
    showToast('注册成功！欢迎加入 🌸', 'success')
    router.replace('/app/match')
  } catch (err) {
    submitError.value = err.message || '注册失败，请重试'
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

.code-btn {
  padding: 4px 12px;
  background: var(--color-primary-bg);
  color: var(--color-primary-dark);
  border-radius: var(--radius-full);
  font-size: var(--font-size-xs);
  font-weight: 500;
  white-space: nowrap;
  transition: all var(--transition-fast);
}

.code-btn.disabled {
  background: var(--color-border-light);
  color: var(--color-text-muted);
  cursor: not-allowed;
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
