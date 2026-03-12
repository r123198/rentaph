<script setup>
import { computed } from 'vue'

const props = defineProps({
  segments: { type: Array, required: true }, // [{ label, value, color }]
  size: { type: Number, default: 160 },
  strokeWidth: { type: Number, default: 24 },
})

const total = computed(() => props.segments.reduce((sum, s) => sum + s.value, 0) || 1)

const arcs = computed(() => {
  const radius = (props.size - props.strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  let offset = 0
  return props.segments.map((s) => {
    const pct = s.value / total.value
    const dashLength = pct * circumference
    const arc = {
      ...s,
      radius,
      circumference,
      dasharray: `${dashLength} ${circumference - dashLength}`,
      dashoffset: -offset,
      pct: Math.round(pct * 100),
    }
    offset += dashLength
    return arc
  })
})

const center = computed(() => props.size / 2)
</script>

<template>
  <div class="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
    <!-- Donut -->
    <div class="relative shrink-0" :style="{ width: size + 'px', height: size + 'px' }">
      <svg :viewBox="`0 0 ${size} ${size}`" :width="size" :height="size" shape-rendering="geometricPrecision">
        <!-- Background ring -->
        <circle
          :cx="center"
          :cy="center"
          :r="(size - strokeWidth) / 2"
          fill="none"
          stroke="#E6E2DA"
          :stroke-width="strokeWidth"
        />
        <!-- Segments -->
        <circle
          v-for="(arc, i) in arcs"
          :key="i"
          :cx="center"
          :cy="center"
          :r="arc.radius"
          fill="none"
          :stroke="arc.color"
          :stroke-width="strokeWidth"
          :stroke-dasharray="arc.dasharray"
          :stroke-dashoffset="arc.dashoffset"
          stroke-linecap="round"
          class="chart-donut-animated -rotate-90 origin-center"
          :style="{
            transformOrigin: `${center}px ${center}px`,
            '--circumference': arc.circumference,
            '--target-offset': arc.dashoffset,
            animationDelay: i * 0.15 + 's',
          }"
        />
      </svg>
      <div class="absolute inset-0 flex flex-col items-center justify-center">
        <span class="text-2xl font-bold text-japandi-text">{{ total }}</span>
        <span class="text-xs text-japandi-muted">Total</span>
      </div>
    </div>

    <!-- Legend -->
    <div class="flex flex-wrap gap-x-5 gap-y-2 sm:flex-col">
      <div v-for="(arc, i) in arcs" :key="i" class="flex items-center gap-2">
        <span class="inline-block h-3 w-3 rounded-full" :style="{ backgroundColor: arc.color }"></span>
        <span class="text-sm text-japandi-text">{{ arc.label }}</span>
        <span class="text-sm font-semibold text-japandi-muted">{{ arc.value }} ({{ arc.pct }}%)</span>
      </div>
    </div>
  </div>
</template>
