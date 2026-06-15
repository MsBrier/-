<template>
  <div id="app-root" @click="handleGlobalClick">
    <!-- Floating hearts/particles -->
    <div class="floating-particles" ref="particlesRef"></div>

    <router-view v-slot="{ Component, route }">
      <transition :name="route.meta.transition || 'fade'" mode="out-in">
        <component :is="Component" :key="route.path" />
      </transition>
    </router-view>
    <BaseToast />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import BaseToast from '@/components/common/BaseToast.vue'

const particlesRef = ref(null)

// --- Global click ripple ---
function createRipple(e) {
  const target = e.target.closest('button, .ripple, .btn, [data-ripple]')
  if (!target) return

  const ripple = document.createElement('span')
  ripple.className = 'ripple-effect'

  const rect = target.getBoundingClientRect()
  const size = Math.max(rect.width, rect.height)
  ripple.style.width = ripple.style.height = size + 'px'
  ripple.style.left = (e.clientX - rect.left - size / 2) + 'px'
  ripple.style.top = (e.clientY - rect.top - size / 2) + 'px'

  target.appendChild(ripple)
  ripple.addEventListener('animationend', () => ripple.remove())
}

// --- Floating hearts on button clicks ---
function spawnParticles(e) {
  const target = e.target.closest('button, .btn, .action-btn, .fab, [data-hearts]')
  if (!target) return

  const emojis = ['💕', '💖', '💗', '✨', '🌸', '💝', '🩷', '🌷', '🎀', '💫']
  const count = target.classList.contains('action-like') || target.classList.contains('fab') ? 6 : 2

  for (let i = 0; i < count; i++) {
    const particle = document.createElement('span')
    particle.className = 'floating-particle'
    particle.textContent = emojis[Math.floor(Math.random() * emojis.length)]
    particle.style.left = (e.clientX + (Math.random() - 0.5) * 80) + 'px'
    particle.style.top = (e.clientY + (Math.random() - 0.5) * 20) + 'px'
    particle.style.animationDuration = (1 + Math.random() * 2) + 's'
    particle.style.fontSize = (14 + Math.random() * 18) + 'px'

    particlesRef.value?.appendChild(particle)
    particle.addEventListener('animationend', () => particle.remove())
  }
}

function handleGlobalClick(e) {
  createRipple(e)
  spawnParticles(e)
}

onMounted(() => {
  // Add global click listener for ripple
  document.addEventListener('click', handleGlobalClick, true)
})
</script>

<style scoped>
#app-root {
  width: 100%;
  min-height: 100vh;
  background: var(--color-bg);
  position: relative;
}

/* Page transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

.slide-left-enter-active,
.slide-left-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.slide-left-enter-from {
  transform: translateX(100%);
  opacity: 0;
}
.slide-left-leave-to {
  transform: translateX(-30%);
  opacity: 0;
}
</style>
