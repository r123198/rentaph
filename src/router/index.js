import { createRouter, createWebHistory } from 'vue-router'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
  },
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/properties',
    name: 'Properties',
    component: () => import('@/views/PropertiesView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/tenants',
    name: 'Tenants',
    component: () => import('@/views/TenantsView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/unit/:id',
    name: 'UnitDetail',
    component: () => import('@/views/UnitDetailView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/unit/:id/reading',
    name: 'AddReading',
    component: () => import('@/views/AddReadingView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/maintenance',
    name: 'Maintenance',
    component: () => import('@/views/MaintenanceView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/ledger',
    name: 'Ledger',
    component: () => import('@/views/LedgerView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: { requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  if (!isSupabaseConfigured) {
    if (to.name !== 'Login') return { name: 'Login' }
    return
  }

  const { data: { session } } = await supabase.auth.getSession()

  if (to.meta.requiresAuth && !session) {
    return { name: 'Login' }
  }

  if (to.name === 'Login' && session) {
    return { name: 'Dashboard' }
  }
})

export default router
