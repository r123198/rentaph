<script setup>
import { computed } from 'vue'

const props = defineProps({
  items: { type: Array, required: true }, // [{ label, value, color }]
})

const maxVal = computed(() => Math.max(...props.items.map((i) => i.value), 1))
</script>

<template>
  <div class="space-y-3">
    <div v-for="(item, i) in items" :key="i">
      <div class="mb-1 flex items-center justify-between">
        <span class="text-sm font-medium text-japandi-text">{{ item.label }}</span>
        <span class="text-sm font-semibold text-japandi-muted">{{ item.value }}</span>
      </div>
      <div class="h-3 overflow-hidden rounded-full bg-japandi-surface">
        <div
          class="chart-fill-animated h-full rounded-full"
          :style="{ width: (item.value / maxVal) * 100 + '%', backgroundColor: item.color, animationDelay: i * 0.1 + 's' }"
        ></div>
      </div>
    </div>
  </div>
</template>
