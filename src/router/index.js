import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'

const routes = [
  {
    path: '/',
    redirect: '/app/match'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { guest: true, transition: 'fade' }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { guest: true, transition: 'slide-left' }
  },
  {
    path: '/app',
    component: () => import('@/layouts/TabLayout.vue'),
    meta: { auth: true },
    children: [
      {
        path: 'match',
        name: 'Match',
        component: () => import('@/views/MatchView.vue'),
        meta: { title: '智能匹配', icon: 'sparkles' }
      },
      {
        path: 'square',
        name: 'BuddySquare',
        component: () => import('@/views/BuddySquareView.vue'),
        meta: { title: '搭子广场', icon: 'users' }
      },
      {
        path: 'activity',
        name: 'Activity',
        component: () => import('@/views/ActivityView.vue'),
        meta: { title: '活动组队', icon: 'calendar' }
      },
      {
        path: 'notification',
        name: 'Notification',
        component: () => import('@/views/NotificationView.vue'),
        meta: { title: '消息', icon: 'bell' }
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/views/ProfileView.vue'),
        meta: { title: '我的', icon: 'user' }
      },
      {
        path: '',
        redirect: { name: 'Match' }
      }
    ]
  },
  {
    path: '/buddy/:id',
    name: 'BuddyDetail',
    component: () => import('@/views/BuddyDetailView.vue'),
    meta: { auth: true, transition: 'slide-left' }
  },
  {
    path: '/activity/:id',
    name: 'ActivityDetail',
    component: () => import('@/views/ActivityDetailView.vue'),
    meta: { auth: true, transition: 'slide-left' }
  },
  {
    path: '/activity/create',
    name: 'ActivityCreate',
    component: () => import('@/views/ActivityCreateView.vue'),
    meta: { auth: true, transition: 'slide-left' }
  },
  {
    path: '/profile/edit',
    name: 'ProfileEdit',
    component: () => import('@/views/ProfileEditView.vue'),
    meta: { auth: true, transition: 'slide-left' }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: { auth: true, transition: 'slide-left' }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { transition: 'fade' }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  // Initialize auth state on first navigation
  if (!authStore.isAuthenticated) {
    authStore.checkAuth()
  }

  // Auth guard
  if (to.matched.some(record => record.meta.auth)) {
    if (!authStore.isAuthenticated) {
      next({
        name: 'Login',
        query: { redirect: to.fullPath }
      })
      return
    }
  }

  // Guest guard (login/register pages)
  if (to.matched.some(record => record.meta.guest)) {
    if (authStore.isAuthenticated) {
      next({ name: 'Match' })
      return
    }
  }

  next()
})

export default router
