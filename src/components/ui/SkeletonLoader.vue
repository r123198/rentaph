<script setup>
defineProps({
  variant: { type: String, default: 'line' }, // line, table, stat-cards, chart-bar, chart-donut, chart-horizontal
  rows: { type: Number, default: 5 },
  cols: { type: Number, default: 4 },
  cards: { type: Number, default: 4 },
})
</script>

<template>
  <!-- Single line skeleton -->
  <div v-if="variant === 'line'" class="skeleton h-4 w-full rounded-lg"></div>

  <!-- Table skeleton -->
  <div v-else-if="variant === 'table'" class="overflow-hidden rounded-2xl bg-white shadow-sm">
    <!-- Header -->
    <div class="flex gap-4 border-b border-japandi-surface px-4 py-3">
      <div v-for="c in cols" :key="'h-' + c" class="skeleton h-3 rounded" :class="c === 1 ? 'w-32' : 'w-20'"></div>
    </div>
    <!-- Rows -->
    <div v-for="r in rows" :key="'r-' + r" class="flex items-center gap-4 border-b border-japandi-surface/30 px-4 py-3.5">
      <div v-for="c in cols" :key="'rc-' + c" class="skeleton h-3.5 rounded" :style="{ width: c === 1 ? '40%' : (20 + Math.random() * 15) + '%', animationDelay: (r * 0.05 + c * 0.03) + 's' }"></div>
    </div>
  </div>

  <!-- Stat cards skeleton -->
  <div v-else-if="variant === 'stat-cards'" class="grid grid-cols-2 gap-3 md:grid-cols-4">
    <div v-for="i in cards" :key="i" class="rounded-2xl bg-white p-4 shadow-sm">
      <div class="mb-3 flex items-center justify-between">
        <div class="skeleton h-3 w-16 rounded"></div>
        <div class="skeleton h-9 w-9 rounded-xl" :style="{ animationDelay: i * 0.1 + 's' }"></div>
      </div>
      <div class="skeleton h-7 w-14 rounded" :style="{ animationDelay: i * 0.1 + 0.05 + 's' }"></div>
    </div>
  </div>

  <!-- Bar chart skeleton -->
  <div v-else-if="variant === 'chart-bar'" class="rounded-2xl bg-white p-5 shadow-sm">
    <div class="mb-1 flex items-center justify-between">
      <div class="skeleton h-4 w-32 rounded"></div>
      <div class="flex gap-4">
        <div class="skeleton h-3 w-16 rounded"></div>
        <div class="skeleton h-3 w-16 rounded"></div>
      </div>
    </div>
    <div class="skeleton mb-4 mt-1 h-3 w-20 rounded"></div>
    <div class="flex items-end gap-3 pt-4" style="height: 180px">
      <div v-for="i in 6" :key="i" class="skeleton flex-1 rounded-t-md" :style="{ height: (30 + Math.random() * 60) + '%', animationDelay: i * 0.08 + 's' }"></div>
    </div>
  </div>

  <!-- Donut chart skeleton -->
  <div v-else-if="variant === 'chart-donut'" class="rounded-2xl bg-white p-5 shadow-sm">
    <div class="skeleton mb-4 h-4 w-24 rounded"></div>
    <div class="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
      <div class="skeleton h-[140px] w-[140px] shrink-0 rounded-full"></div>
      <div class="flex flex-col gap-3">
        <div v-for="i in 3" :key="i" class="flex items-center gap-2">
          <div class="skeleton h-3 w-3 rounded-full" :style="{ animationDelay: i * 0.1 + 's' }"></div>
          <div class="skeleton h-3 w-24 rounded" :style="{ animationDelay: i * 0.1 + 's' }"></div>
        </div>
      </div>
    </div>
  </div>

  <!-- Horizontal bar chart skeleton -->
  <div v-else-if="variant === 'chart-horizontal'" class="rounded-2xl bg-white p-5 shadow-sm">
    <div class="skeleton mb-4 h-4 w-36 rounded"></div>
    <div class="space-y-3">
      <div v-for="i in 3" :key="i">
        <div class="mb-1 flex items-center justify-between">
          <div class="skeleton h-3 w-20 rounded" :style="{ animationDelay: i * 0.1 + 's' }"></div>
          <div class="skeleton h-3 w-8 rounded" :style="{ animationDelay: i * 0.1 + 's' }"></div>
        </div>
        <div class="h-3 overflow-hidden rounded-full bg-japandi-surface">
          <div class="skeleton h-full rounded-full" :style="{ width: (30 + Math.random() * 50) + '%', animationDelay: i * 0.12 + 's' }"></div>
        </div>
      </div>
    </div>
  </div>

  <!-- Dashboard banner skeleton -->
  <div v-else-if="variant === 'banner'" class="grid gap-4 md:grid-cols-2">
    <div class="rounded-2xl bg-japandi-surface p-5">
      <div class="flex items-center justify-between">
        <div class="space-y-2">
          <div class="skeleton h-3 w-24 rounded"></div>
          <div class="skeleton h-8 w-16 rounded"></div>
          <div class="skeleton mt-1 h-3 w-28 rounded"></div>
        </div>
        <div class="skeleton h-20 w-20 rounded-full"></div>
      </div>
    </div>
    <div class="hidden rounded-2xl bg-japandi-surface p-5 md:block">
      <div class="space-y-2">
        <div class="skeleton h-3 w-36 rounded"></div>
        <div class="skeleton h-8 w-24 rounded"></div>
        <div class="skeleton mt-1 h-3 w-32 rounded"></div>
      </div>
    </div>
  </div>

  <!-- Ledger summary cards skeleton -->
  <div v-else-if="variant === 'ledger-cards'" class="grid grid-cols-2 gap-3 lg:grid-cols-4">
    <div class="rounded-2xl bg-japandi-surface p-4 lg:p-5">
      <div class="skeleton mb-2 h-3 w-20 rounded"></div>
      <div class="skeleton h-7 w-24 rounded"></div>
      <div class="skeleton mt-1 h-3 w-14 rounded"></div>
    </div>
    <div class="rounded-2xl bg-japandi-surface p-4 lg:p-5">
      <div class="skeleton mb-2 h-3 w-16 rounded"></div>
      <div class="skeleton h-7 w-20 rounded"></div>
      <div class="skeleton mt-1 h-3 w-14 rounded"></div>
    </div>
    <div class="hidden rounded-2xl bg-japandi-surface p-5 lg:block">
      <div class="skeleton mb-2 h-3 w-16 rounded"></div>
      <div class="skeleton h-7 w-12 rounded"></div>
      <div class="skeleton mt-1 h-3 w-16 rounded"></div>
    </div>
    <div class="hidden rounded-2xl bg-japandi-surface p-5 lg:block">
      <div class="skeleton mb-2 h-3 w-20 rounded"></div>
      <div class="skeleton h-7 w-12 rounded"></div>
      <div class="skeleton mt-1 h-3 w-16 rounded"></div>
    </div>
  </div>

  <!-- Unit detail skeleton -->
  <div v-else-if="variant === 'unit-detail'" class="space-y-6">
    <div class="grid grid-cols-3 gap-3">
      <div v-for="i in 3" :key="i" class="rounded-2xl bg-japandi-surface p-4">
        <div class="skeleton mx-auto mb-2 h-5 w-5 rounded" :style="{ animationDelay: i * 0.1 + 's' }"></div>
        <div class="skeleton mx-auto mb-1 h-3 w-16 rounded"></div>
        <div class="skeleton mx-auto h-4 w-20 rounded"></div>
      </div>
    </div>
    <div>
      <div class="skeleton mb-3 h-4 w-14 rounded"></div>
      <div class="skeleton h-16 w-full rounded-2xl"></div>
    </div>
  </div>
</template>
