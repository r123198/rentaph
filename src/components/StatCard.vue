<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  icon: { type: Object, default: null },
  color: { type: String, default: 'text-japandi-primary' },
  bgColor: { type: String, default: 'bg-japandi-primary-tint' },
})
</script>

<template>
  <div class="rounded-2xl bg-white p-4 shadow-sm">
    <div class="mb-2 flex items-center justify-between">
      <p class="text-sm font-semibold uppercase tracking-wide text-japandi-muted">{{ label }}</p>
      <div v-if="icon" class="flex h-9 w-9 items-center justify-center rounded-xl" :class="bgColor">
        <component :is="icon" :size="18" weight="regular" :class="color" />
      </div>
    </div>
    <p class="text-2xl font-bold text-japandi-text">{{ value }}</p>
  </div>
</template>
