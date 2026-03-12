<script setup>
import { onMounted, onUnmounted, computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUnitsStore } from '@/stores/units'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { PhCheckCircle } from '@phosphor-icons/vue'
import PageLayout from '@/components/ui/PageLayout.vue'
import SkeletonLoader from '@/components/ui/SkeletonLoader.vue'

const unitsStore = useUnitsStore()
const router = useRouter()

const allReadings = ref([])
const loading = ref(false)
const activeFilter = ref('unpaid')

const filters = [
  { key: 'all', label: 'All' },
  { key: 'unpaid', label: 'Unpaid' },
  { key: 'paid', label: 'Paid' },
]

async function fetchAllReadings() {
  if (!isSupabaseConfigured) return
  loading.value = true
  const { data, error } = await supabase
    .from('readings')
    .select('*, units(id, name)')
    .order('created_at', { ascending: false })

  if (error) { console.error(error); loading.value = false; return }
  allReadings.value = data
  loading.value = false
}

const filteredReadings = computed(() => {
  if (activeFilter.value === 'all') return allReadings.value
  if (activeFilter.value === 'unpaid') return allReadings.value.filter((r) => !r.is_paid)
  return allReadings.value.filter((r) => r.is_paid)
})

const totalCollected = computed(() =>
  allReadings.value.filter((r) => r.is_paid).reduce((sum, r) => sum + (r.total_bill || 0), 0)
)
const totalOutstanding = computed(() =>
  allReadings.value.filter((r) => !r.is_paid).reduce((sum, r) => sum + (r.total_bill || 0), 0)
)
const unpaidCount = computed(() => allReadings.value.filter((r) => !r.is_paid).length)
const paidCount = computed(() => allReadings.value.filter((r) => r.is_paid).length)

let realtimeChannel = null

onMounted(() => {
  fetchAllReadings()
  if (unitsStore.units.length === 0) unitsStore.fetchUnits()
  if (isSupabaseConfigured) {
    realtimeChannel = supabase
      .channel('ledger-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'readings' }, () => fetchAllReadings())
      .subscribe()
  }
})

onUnmounted(() => {
  if (realtimeChannel) supabase.removeChannel(realtimeChannel)
})

async function markAsPaid(id) {
  if (!isSupabaseConfigured) return
  const { error } = await supabase
    .from('readings')
    .update({ is_paid: true, paid_at: new Date().toISOString() })
    .eq('id', id)
  if (error) { console.error(error); return }
  const index = allReadings.value.findIndex((r) => r.id === id)
  if (index !== -1) {
    allReadings.value[index].is_paid = true
    allReadings.value[index].paid_at = new Date().toISOString()
  }
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })
}
</script>

<template>
  <PageLayout>
    <h1 class="mb-6 text-2xl font-bold text-japandi-text lg:text-3xl">Ledger</h1>

    <!-- Loading -->
    <template v-if="loading">
      <SkeletonLoader variant="ledger-cards" class="mb-6" />
      <div class="mb-5 flex gap-2">
        <div v-for="i in 3" :key="i" class="skeleton h-7 w-16 rounded-full"></div>
      </div>
      <SkeletonLoader variant="table" :rows="6" :cols="8" />
    </template>

    <template v-else>
    <!-- Summary Cards -->
    <div class="animate-fade-in mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div class="rounded-2xl bg-japandi-primary p-4 text-white lg:p-5">
        <p class="text-xs opacity-70">Total Collected</p>
        <p class="text-xl font-bold lg:text-2xl">₱{{ totalCollected.toLocaleString() }}</p>
        <p class="mt-1 text-xs opacity-60">{{ paidCount }} bills</p>
      </div>
      <div class="rounded-2xl bg-japandi-surface p-4 lg:p-5">
        <p class="text-sm text-japandi-muted">Outstanding</p>
        <p class="text-2xl font-bold text-japandi-danger lg:text-3xl">₱{{ totalOutstanding.toLocaleString() }}</p>
        <p class="mt-1 text-sm text-japandi-muted">{{ unpaidCount }} unpaid</p>
      </div>
      <div class="hidden rounded-2xl bg-japandi-surface p-5 lg:block">
        <p class="text-sm text-japandi-muted">Total Bills</p>
        <p class="text-2xl font-bold text-japandi-text">{{ allReadings.length }}</p>
        <p class="mt-1 text-sm text-japandi-muted">all records</p>
      </div>
      <div class="hidden rounded-2xl bg-japandi-surface p-5 lg:block">
        <p class="text-sm text-japandi-muted">Collection Rate</p>
        <p class="text-2xl font-bold text-japandi-primary">
          {{ allReadings.length > 0 ? Math.round((paidCount / allReadings.length) * 100) : 0 }}%
        </p>
        <p class="mt-1 text-sm text-japandi-muted">paid on time</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="mb-5 flex gap-2">
      <button
        v-for="f in filters"
        :key="f.key"
        @click="activeFilter = f.key"
        class="rounded-full px-4 py-1.5 text-xs font-semibold transition-colors"
        :class="activeFilter === f.key
          ? 'bg-japandi-primary text-white'
          : 'bg-japandi-surface text-japandi-muted'"
      >
        {{ f.label }}
      </button>
    </div>

    <!-- Empty -->
    <div v-if="filteredReadings.length === 0" class="flex flex-col items-center py-16 text-center">
      <div class="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-japandi-surface">
        <PhCheckCircle :size="32" weight="thin" class="text-japandi-primary" />
      </div>
      <h3 class="mb-1 text-base font-semibold text-japandi-text">
        {{ activeFilter === 'unpaid' ? 'All caught up!' : 'No records yet' }}
      </h3>
      <p class="text-base text-japandi-muted">
        {{ activeFilter === 'unpaid' ? 'No unpaid bills.' : 'Billing records will appear here.' }}
      </p>
    </div>

    <!-- Table -->
    <div v-else class="animate-fade-in overflow-x-auto rounded-2xl bg-white shadow-sm">
      <table class="w-full min-w-[780px] text-left text-sm">
        <thead>
          <tr class="border-b border-japandi-surface text-xs font-semibold uppercase tracking-wide text-japandi-muted">
            <th class="px-4 py-3">Date</th>
            <th class="px-4 py-3">Unit</th>
            <th class="px-4 py-3 text-right">Electric</th>
            <th class="px-4 py-3 text-right">Water</th>
            <th class="px-4 py-3 text-right">Total</th>
            <th class="px-4 py-3 text-center">Status</th>
            <th class="px-4 py-3">Paid On</th>
            <th class="px-4 py-3 text-center">Action</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-japandi-surface/50">
          <tr
            v-for="reading in filteredReadings"
            :key="reading.id"
            class="transition-colors hover:bg-japandi-bg/50"
          >
            <td class="px-4 py-3 text-japandi-muted">{{ formatDate(reading.created_at) }}</td>
            <td class="px-4 py-3 font-medium text-japandi-text">{{ reading.units?.name || 'Unit' }}</td>
            <td class="px-4 py-3 text-right text-japandi-muted">₱{{ reading.electric_cost?.toLocaleString() }}</td>
            <td class="px-4 py-3 text-right text-japandi-muted">₱{{ reading.water_cost?.toLocaleString() }}</td>
            <td class="px-4 py-3 text-right font-bold text-japandi-primary">₱{{ reading.total_bill?.toLocaleString() }}</td>
            <td class="px-4 py-3 text-center">
              <span
                class="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold"
                :class="reading.is_paid ? 'bg-japandi-primary-badge text-japandi-primary' : 'bg-japandi-danger-badge text-japandi-danger'"
              >
                {{ reading.is_paid ? 'Paid' : 'Unpaid' }}
              </span>
            </td>
            <td class="px-4 py-3 text-japandi-muted">
              {{ reading.is_paid && reading.paid_at ? formatDate(reading.paid_at) : '—' }}
            </td>
            <td class="px-4 py-3 text-center">
              <button
                v-if="!reading.is_paid"
                @click="markAsPaid(reading.id)"
                class="rounded-lg bg-japandi-primary px-3 py-1.5 text-xs font-medium text-white transition-all active:scale-95"
              >
                Mark Paid
              </button>
              <button
                v-else
                @click="router.push(`/unit/${reading.unit_id}`)"
                class="rounded-lg bg-japandi-surface px-3 py-1.5 text-xs font-medium text-japandi-muted transition-colors hover:text-japandi-primary"
              >
                View Unit
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    </template>
  </PageLayout>
</template>
