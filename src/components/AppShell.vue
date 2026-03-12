<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  PhSquaresFour,
  PhBuildings,
  PhUsers,
  PhWrench,
  PhReceipt,
  PhGear,
  PhHouse,
  PhSignOut,
} from '@phosphor-icons/vue'
import { useAuthStore } from '@/stores/auth'
import { useProfileStore } from '@/stores/profile'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const profileStore = useProfileStore()

const tabs = [
  { name: 'Dashboard', path: '/', icon: PhSquaresFour },
  { name: 'Properties', path: '/properties', icon: PhBuildings },
  { name: 'Tenants', path: '/tenants', icon: PhUsers },
  { name: 'Maintenance', path: '/maintenance', icon: PhWrench },
  { name: 'Ledger', path: '/ledger', icon: PhReceipt },
  { name: 'Settings', path: '/settings', icon: PhGear },
]

const activeTab = computed(() => {
  if (route.path.startsWith('/unit')) return '/properties'
  if (route.path.startsWith('/tenants')) return '/tenants'
  return tabs.find((t) => t.path === route.path)?.path || '/'
})

const firstName = computed(() => {
  if (profileStore.profile?.full_name) return profileStore.profile.full_name.split(' ')[0]
  const meta = auth.user?.user_metadata
  return meta?.full_name?.split(' ')[0] || meta?.name?.split(' ')[0] || 'Boss'
})

async function handleSignOut() {
  await auth.signOut()
  router.push('/login')
}
</script>

<template>
  <div class="flex min-h-dvh">
    <!-- Desktop Sidebar (lg+) -->
    <aside class="fixed inset-y-0 left-0 z-50 hidden w-60 flex-col border-r border-japandi-surface bg-white lg:flex">
      <!-- Logo -->
      <div class="flex items-center gap-3 px-6 py-5">
        <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-japandi-primary">
          <PhHouse :size="18" weight="fill" class="text-white" />
        </div>
        <span class="text-lg font-bold text-japandi-text">RentPH</span>
      </div>

      <!-- Nav Links -->
      <nav class="flex-1 space-y-1 px-3 py-2">
        <button
          v-for="tab in tabs"
          :key="tab.path"
          @click="router.push(tab.path)"
          class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors"
          :class="activeTab === tab.path
            ? 'bg-japandi-primary-tint text-japandi-primary'
            : 'text-japandi-muted hover:bg-japandi-surface hover:text-japandi-text'"
        >
          <component :is="tab.icon" :size="20" :weight="activeTab === tab.path ? 'fill' : 'light'" />
          {{ tab.name }}
        </button>
      </nav>

      <!-- User Footer -->
      <div class="border-t border-japandi-surface px-4 py-4">
        <div class="flex items-center gap-3">
          <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-japandi-primary text-xs font-bold text-white">
            {{ firstName.charAt(0) }}
          </div>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-japandi-text">{{ firstName }}</p>
            <p class="truncate text-sm text-japandi-muted">{{ auth.user?.email }}</p>
          </div>
          <button @click="handleSignOut" class="shrink-0 rounded-lg p-1.5 text-japandi-muted transition-colors hover:text-japandi-danger">
            <PhSignOut :size="16" weight="light" />
          </button>
        </div>
      </div>
    </aside>

    <!-- Tablet Sidebar (md only) -->
    <aside class="fixed inset-y-0 left-0 z-50 hidden w-16 flex-col items-center border-r border-japandi-surface bg-white md:flex lg:hidden">
      <!-- Logo -->
      <div class="flex h-14 w-full items-center justify-center">
        <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-japandi-primary">
          <PhHouse :size="18" weight="fill" class="text-white" />
        </div>
      </div>

      <!-- Nav Icons -->
      <nav class="flex flex-1 flex-col items-center gap-1 py-2">
        <button
          v-for="tab in tabs"
          :key="tab.path"
          @click="router.push(tab.path)"
          class="flex h-10 w-10 items-center justify-center rounded-xl transition-colors"
          :class="activeTab === tab.path
            ? 'bg-japandi-primary-tint text-japandi-primary'
            : 'text-japandi-muted hover:bg-japandi-surface hover:text-japandi-text'"
          :title="tab.name"
        >
          <component :is="tab.icon" :size="22" :weight="activeTab === tab.path ? 'fill' : 'light'" />
        </button>
      </nav>

      <!-- User -->
      <div class="py-4">
        <button @click="handleSignOut" class="flex h-10 w-10 items-center justify-center rounded-xl text-japandi-muted transition-colors hover:text-japandi-danger" title="Sign Out">
          <PhSignOut :size="20" weight="light" />
        </button>
      </div>
    </aside>

    <!-- Mobile Bottom Nav -->
    <nav class="fixed bottom-0 left-0 right-0 z-40 border-t border-japandi-surface bg-japandi-bg/95 backdrop-blur-sm safe-bottom md:hidden">
      <div class="mx-auto flex max-w-lg">
        <button
          v-for="tab in tabs"
          :key="tab.path"
          @click="router.push(tab.path)"
          class="flex flex-1 flex-col items-center gap-0.5 py-2 transition-colors"
          :class="activeTab === tab.path ? 'text-japandi-primary' : 'text-japandi-muted'"
        >
          <component :is="tab.icon" :size="22" :weight="activeTab === tab.path ? 'fill' : 'light'" />
          <span class="text-xs font-semibold">{{ tab.name }}</span>
        </button>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="min-h-dvh w-full bg-japandi-bg md:pl-16 lg:pl-60">
      <slot />
    </main>
  </div>
</template>
