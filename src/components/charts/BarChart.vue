<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: { type: Array, required: true }, // [{ label, value, value2? }]
  barColor: { type: String, default: '#4F5B48' },
  bar2Color: { type: String, default: '#C49A5C' },
  height: { type: Number, default: 200 },
  showSecondary: { type: Boolean, default: false },
  formatValue: { type: Function, default: (v) => v.toLocaleString() },
})

const maxVal = computed(() => {
  let max = 0
  props.data.forEach((d) => {
    if (d.value > max) max = d.value
    if (props.showSecondary && d.value2 > max) max = d.value2
  })
  return max || 1
})

const chartWidth = computed(() => props.data.length * 80)
</script>

<template>
  <div class="overflow-x-auto">
    <svg
      :viewBox="`0 0 ${Math.max(chartWidth, 320)} ${height + 40}`"
      :class="`w-full min-w-[320px]`"
      shape-rendering="geometricPrecision"
    >
      <!-- Grid lines -->
      <line
        v-for="i in 4"
        :key="'grid-' + i"
        :x1="40"
        :x2="Math.max(chartWidth, 320) - 10"
        :y1="(height / 4) * (i - 1) + 10"
        :y2="(height / 4) * (i - 1) + 10"
        stroke="#E6E2DA"
        stroke-width="1"
        stroke-dasharray="4,4"
      />

      <!-- Y-axis labels -->
      <text
        v-for="i in 4"
        :key="'y-' + i"
        :x="36"
        :y="(height / 4) * (i - 1) + 14"
        text-anchor="end"
        class="fill-japandi-muted"
        font-size="10"
      >
        {{ formatValue(Math.round(maxVal * (1 - (i - 1) / 4))) }}
      </text>

      <!-- Bars -->
      <g v-for="(item, idx) in data" :key="idx">
        <!-- Primary bar -->
        <rect
          :x="50 + idx * 70 + (showSecondary ? 0 : 10)"
          :y="10 + height - (item.value / maxVal) * height"
          :width="showSecondary ? 22 : 30"
          :height="(item.value / maxVal) * height"
          :fill="barColor"
          rx="4"
          ry="4"
          class="chart-bar-animated"
          :style="{ animationDelay: idx * 0.08 + 's' }"
        />
        <!-- Secondary bar -->
        <rect
          v-if="showSecondary"
          :x="50 + idx * 70 + 26"
          :y="10 + height - ((item.value2 || 0) / maxVal) * height"
          :width="22"
          :height="((item.value2 || 0) / maxVal) * height"
          :fill="bar2Color"
          rx="4"
          ry="4"
          class="chart-bar-animated"
          :style="{ animationDelay: idx * 0.08 + 0.04 + 's' }"
        />
        <!-- Value label on hover area -->
        <title>{{ item.label }}: {{ formatValue(item.value) }}{{ showSecondary ? ' / ' + formatValue(item.value2 || 0) : '' }}</title>
        <!-- X-axis label -->
        <text
          :x="50 + idx * 70 + (showSecondary ? 24 : 25)"
          :y="height + 28"
          text-anchor="middle"
          class="fill-japandi-muted"
          font-size="11"
          font-weight="500"
        >
          {{ item.label }}
        </text>
      </g>
    </svg>
  </div>
</template>
