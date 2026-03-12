<script setup>
import { onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import AppShell from '@/components/AppShell.vue'

const auth = useAuthStore()
const route = useRoute()

const showShell = computed(() => route.name && route.name !== 'Login')

onMounted(() => {
  auth.init()
})
</script>

<template>
  <div class="min-h-dvh bg-japandi-bg">
    <AppShell v-if="showShell">
      <RouterView />
    </AppShell>
    <RouterView v-else />
  </div>
</template>
