<script setup>
import { PhHouse, PhUser } from '@phosphor-icons/vue'

defineProps({
  unit: { type: Object, required: true },
})

const statusStyle = {
  occupied: 'bg-japandi-primary-badge text-japandi-primary',
  vacant: 'bg-japandi-surface text-japandi-muted',
  reserved: 'bg-japandi-accent-badge text-japandi-accent',
  maintenance: 'bg-japandi-danger-badge text-japandi-danger',
}
</script>

<template>
  <div class="cursor-pointer rounded-2xl bg-white p-4 shadow-sm transition-all hover:shadow-md active:scale-[0.98]">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-3">
        <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-japandi-primary-tint">
          <PhHouse :size="20" weight="regular" class="text-japandi-primary" />
        </div>
        <div>
          <p class="text-sm font-bold text-japandi-text">{{ unit.name }}</p>
          <div class="mt-0.5 flex items-center gap-1 text-sm text-japandi-muted">
            <PhUser :size="14" weight="regular" />
            <span>{{ unit.tenants?.[0]?.name || 'Vacant' }}</span>
          </div>
        </div>
      </div>
      <div class="text-right">
        <p class="text-sm font-bold text-japandi-primary">₱{{ unit.base_rent?.toLocaleString() }}</p>
        <span
          class="mt-1 inline-block rounded-full px-2.5 py-1 text-xs font-semibold capitalize"
          :class="statusStyle[unit.status] || statusStyle.vacant"
        >
          {{ unit.status || 'vacant' }}
        </span>
      </div>
    </div>
  </div>
</template>
