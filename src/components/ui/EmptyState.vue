<script setup>
import { PhHouse } from '@phosphor-icons/vue'

defineProps({
  title: { type: String, default: 'Nothing here yet' },
  description: { type: String, default: '' },
})
</script>

<template>
  <div class="flex flex-col items-center py-16 text-center">
    <div class="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-japandi-surface">
      <PhHouse :size="32" weight="thin" class="text-japandi-muted" />
    </div>
    <h3 class="mb-1 text-base font-semibold text-japandi-text">{{ title }}</h3>
    <p class="text-base text-japandi-muted">{{ description }}</p>
  </div>
</template>
