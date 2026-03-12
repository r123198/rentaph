<script setup>
import { onMounted, onUnmounted, computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUnitsStore } from '@/stores/units'
import { useProfileStore } from '@/stores/profile'
import { useMaintenanceStore } from '@/stores/maintenance'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import {
  PhBuildings,
  PhUsers,
  PhCurrencyDollar,
  PhWarning,
  PhArrowRight,
  PhWrench,
  PhLightning,
  PhCheckCircle,
  PhHouse,
} from '@phosphor-icons/vue'
import PageLayout from '@/components/ui/PageLayout.vue'
import StatCard from '@/components/StatCard.vue'
import BarChart from '@/components/charts/BarChart.vue'
import DonutChart from '@/components/charts/DonutChart.vue'
import HorizontalBarChart from '@/components/charts/HorizontalBarChart.vue'
import SkeletonLoader from '@/components/ui/SkeletonLoader.vue'

const auth = useAuthStore()
const unitsStore = useUnitsStore()
const profileStore = useProfileStore()
const maintenanceStore = useMaintenanceStore()
const router = useRouter()

// All readings for charts
const allReadings = ref([])
const dashboardLoading = ref(true)

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good Morning'
  if (hour < 18) return 'Good Afternoon'
  return 'Good Evening'
})

const firstName = computed(() => {
  if (profileStore.profile?.full_name) return profileStore.profile.full_name.split(' ')[0]
  const meta = auth.user?.user_metadata
  return meta?.full_name?.split(' ')[0] || meta?.name?.split(' ')[0] || 'Boss'
})

const totalUnits = computed(() => unitsStore.units.length)
const occupiedUnits = computed(() => unitsStore.units.filter((u) => u.status === 'occupied').length)
const vacantUnits = computed(() => unitsStore.units.filter((u) => u.status !== 'occupied').length)
const totalRevenue = computed(() => unitsStore.units.reduce((sum, u) => sum + (u.base_rent || 0), 0))

const unpaidReadings = computed(() =>
  unitsStore.units.reduce((arr, u) => {
    const unpaid = (u.readings || []).filter((r) => !r.is_paid)
    return arr.concat(unpaid.map((r) => ({ ...r, unitName: u.name })))
  }, [])
)

const pendingMaintenance = computed(() =>
  maintenanceStore.requests.filter((r) => r.status !== 'completed')
)

const occupancyRate = computed(() => {
  if (totalUnits.value === 0) return 0
  return Math.round((occupiedUnits.value / totalUnits.value) * 100)
})

// --- Chart data ---

// Monthly revenue (last 6 months)
const monthlyRevenue = computed(() => {
  const months = []
  const now = new Date()
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('en-PH', { month: 'short' })
    months.push({ key, label, collected: 0, outstanding: 0 })
  }
  allReadings.value.forEach((r) => {
    const d = new Date(r.created_at)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const month = months.find((m) => m.key === key)
    if (month) {
      if (r.is_paid) month.collected += r.total_bill || 0
      else month.outstanding += r.total_bill || 0
    }
  })
  return months.map((m) => ({
    label: m.label,
    value: m.collected,
    value2: m.outstanding,
  }))
})

// Unit status donut
const unitStatusSegments = computed(() => {
  const occupied = unitsStore.units.filter((u) => u.status === 'occupied').length
  const vacant = unitsStore.units.filter((u) => u.status === 'vacant').length
  const maintenance = unitsStore.units.filter((u) => u.status === 'maintenance').length
  const reserved = unitsStore.units.filter((u) => u.status === 'reserved').length
  const segments = []
  if (occupied) segments.push({ label: 'Occupied', value: occupied, color: '#4F5B48' })
  if (vacant) segments.push({ label: 'Vacant', value: vacant, color: '#9B9389' })
  if (maintenance) segments.push({ label: 'Maintenance', value: maintenance, color: '#B0614E' })
  if (reserved) segments.push({ label: 'Reserved', value: reserved, color: '#C49A5C' })
  return segments.length ? segments : [{ label: 'No Units', value: 0, color: '#E6E2DA' }]
})

// Maintenance by status
const maintenanceByStatus = computed(() => [
  { label: 'Pending', value: maintenanceStore.requests.filter((r) => r.status === 'pending').length, color: '#B0614E' },
  { label: 'In Progress', value: maintenanceStore.requests.filter((r) => r.status === 'in_progress').length, color: '#C49A5C' },
  { label: 'Completed', value: maintenanceStore.requests.filter((r) => r.status === 'completed').length, color: '#4F5B48' },
])

// Collection rate by unit (top 5)
const collectionByUnit = computed(() => {
  const unitMap = {}
  allReadings.value.forEach((r) => {
    const name = r.units?.name || 'Unknown'
    if (!unitMap[name]) unitMap[name] = { total: 0, paid: 0 }
    unitMap[name].total += r.total_bill || 0
    if (r.is_paid) unitMap[name].paid += r.total_bill || 0
  })
  return Object.entries(unitMap)
    .map(([label, { total, paid }]) => ({
      label,
      value: total > 0 ? Math.round((paid / total) * 100) : 0,
      color: '#4F5B48',
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5)
})

const recentActivity = computed(() => {
  const items = []
  unitsStore.units.forEach((u) => {
    (u.readings || []).slice(0, 2).forEach((r) => {
      items.push({
        id: r.id, type: 'reading',
        title: `New reading for ${u.name}`,
        time: r.created_at, icon: PhLightning, color: 'text-japandi-accent',
      })
    })
  })
  maintenanceStore.requests.slice(0, 3).forEach((m) => {
    items.push({
      id: m.id, type: 'maintenance',
      title: `${m.title} — ${m.units?.name || 'Unit'}`,
      time: m.created_at, icon: PhWrench,
      color: m.status === 'completed' ? 'text-japandi-primary' : 'text-japandi-danger',
    })
  })
  return items.sort((a, b) => new Date(b.time) - new Date(a.time)).slice(0, 6)
})

const recentUnits = computed(() => unitsStore.units.slice(0, 5))

async function fetchAllReadings() {
  if (!isSupabaseConfigured) return
  const { data, error } = await supabase
    .from('readings')
    .select('*, units(id, name)')
    .order('created_at', { ascending: false })
  if (!error) allReadings.value = data
}

onMounted(async () => {
  await Promise.all([
    unitsStore.fetchUnits(),
    profileStore.fetchProfile(),
    maintenanceStore.fetchAll(),
    fetchAllReadings(),
  ])
  dashboardLoading.value = false
  unitsStore.subscribeRealtime()
  maintenanceStore.subscribeRealtime()
})

onUnmounted(() => {
  unitsStore.unsubscribeRealtime()
  maintenanceStore.unsubscribeRealtime()
})

function formatTime(dateStr) {
  const d = new Date(dateStr)
  const now = new Date()
  const diff = now - d
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })
}

function formatPeso(v) {
  if (v >= 1000) return `₱${(v / 1000).toFixed(0)}k`
  return `₱${v}`
}
</script>

<template>
  <PageLayout>
    <!-- Header -->
    <div class="mb-6 flex items-center justify-between">
      <div>
        <p class="text-base text-japandi-muted">{{ greeting }},</p>
        <h1 class="text-2xl font-bold text-japandi-text lg:text-3xl">{{ firstName }}</h1>
      </div>
      <div class="flex h-10 w-10 items-center justify-center rounded-full bg-japandi-primary text-sm font-bold text-white md:hidden">
        {{ firstName.charAt(0) }}
      </div>
    </div>

    <!-- Skeleton Loading State -->
    <template v-if="dashboardLoading">
      <div class="lg:grid lg:grid-cols-3 lg:gap-6">
        <div class="lg:col-span-2">
          <SkeletonLoader variant="banner" class="mb-6" />
          <SkeletonLoader variant="stat-cards" class="mb-6" />
          <SkeletonLoader variant="chart-bar" class="mb-6" />
          <div class="mb-6 grid gap-4 md:grid-cols-2">
            <SkeletonLoader variant="chart-donut" />
            <SkeletonLoader variant="chart-horizontal" />
          </div>
        </div>
        <div class="hidden lg:block space-y-6">
          <div class="rounded-2xl bg-white p-5 shadow-sm">
            <div class="skeleton mb-4 h-4 w-28 rounded"></div>
            <div v-for="i in 3" :key="i" class="mb-3 flex items-start gap-3">
              <div class="skeleton h-7 w-7 shrink-0 rounded-lg"></div>
              <div class="flex-1 space-y-1">
                <div class="skeleton h-3 w-3/4 rounded"></div>
                <div class="skeleton h-3 w-1/2 rounded"></div>
              </div>
            </div>
          </div>
          <div class="rounded-2xl bg-white p-5 shadow-sm">
            <div class="skeleton mb-4 h-4 w-16 rounded"></div>
            <div v-for="i in 4" :key="i" class="mb-2 flex items-center gap-3 rounded-xl px-2 py-2">
              <div class="skeleton h-8 w-8 rounded-lg"></div>
              <div class="flex-1 space-y-1">
                <div class="skeleton h-3 w-2/3 rounded"></div>
                <div class="skeleton h-3 w-1/3 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- Desktop: 3-column layout -->
    <div v-else class="lg:grid lg:grid-cols-3 lg:gap-6 animate-fade-in">

      <!-- LEFT COLUMN -->
      <div class="lg:col-span-2">
        <!-- Occupancy Banner + Revenue -->
        <div class="mb-6 grid gap-4 md:grid-cols-2">
          <div class="overflow-hidden rounded-2xl bg-japandi-primary p-5">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-white/70">Occupancy Rate</p>
                <p class="text-3xl font-bold text-white">{{ occupancyRate }}%</p>
                <p class="mt-1 text-xs text-white/60">{{ occupiedUnits }} of {{ totalUnits }} units</p>
              </div>
              <div class="relative h-20 w-20">
                <svg viewBox="0 0 120 120" class="h-20 w-20 -rotate-90" shape-rendering="geometricPrecision">
                  <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="10" />
                  <circle cx="60" cy="60" r="52" fill="none" stroke="white" stroke-width="10" stroke-linecap="round"
                    :stroke-dasharray="`${occupancyRate * 3.267} 326.73`" />
                </svg>
                <span class="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">{{ occupancyRate }}%</span>
              </div>
            </div>
          </div>

          <div class="hidden rounded-2xl bg-japandi-surface p-5 md:block">
            <p class="text-base text-japandi-muted">Expected Monthly Revenue</p>
            <p class="mt-1 text-3xl font-bold text-japandi-primary">₱{{ totalRevenue.toLocaleString() }}</p>
            <div class="mt-3 flex items-center gap-4 text-sm text-japandi-muted">
              <span>{{ occupiedUnits }} paying units</span>
              <span>&middot;</span>
              <span>{{ unpaidReadings.length }} unpaid bills</span>
            </div>
          </div>
        </div>

        <!-- Stats Grid -->
        <div class="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard label="Total Units" :value="totalUnits" :icon="PhBuildings" color="text-japandi-primary" bgColor="bg-japandi-primary-tint" />
          <StatCard label="Occupied" :value="occupiedUnits" :icon="PhUsers" color="text-japandi-accent" bgColor="bg-japandi-accent-tint" />
          <StatCard label="Vacant" :value="vacantUnits" :icon="PhHouse" color="text-japandi-muted" bgColor="bg-japandi-surface" />
          <StatCard label="Unpaid Bills" :value="unpaidReadings.length" :icon="PhWarning" color="text-japandi-danger" bgColor="bg-japandi-danger-tint" />
        </div>

        <!-- Monthly Revenue Chart -->
        <div class="mb-6 rounded-2xl bg-white p-5 shadow-sm">
          <div class="mb-1 flex items-center justify-between">
            <h3 class="text-base font-semibold text-japandi-text">Monthly Revenue</h3>
            <div class="flex items-center gap-4 text-xs text-japandi-muted">
              <span class="flex items-center gap-1.5">
                <span class="inline-block h-2.5 w-2.5 rounded-sm bg-japandi-primary"></span> Collected
              </span>
              <span class="flex items-center gap-1.5">
                <span class="inline-block h-2.5 w-2.5 rounded-sm bg-japandi-accent"></span> Outstanding
              </span>
            </div>
          </div>
          <p class="mb-4 text-xs text-japandi-muted">Last 6 months</p>
          <BarChart
            :data="monthlyRevenue"
            :show-secondary="true"
            bar-color="#4F5B48"
            bar2-color="#C49A5C"
            :height="180"
            :format-value="formatPeso"
          />
        </div>

        <!-- Charts Row: Unit Status + Maintenance (desktop side by side) -->
        <div class="mb-6 grid gap-4 md:grid-cols-2">
          <!-- Unit Status Donut -->
          <div class="rounded-2xl bg-white p-5 shadow-sm">
            <h3 class="mb-4 text-base font-semibold text-japandi-text">Unit Status</h3>
            <DonutChart :segments="unitStatusSegments" :size="140" :stroke-width="20" />
          </div>

          <!-- Maintenance Overview -->
          <div class="rounded-2xl bg-white p-5 shadow-sm">
            <h3 class="mb-4 text-base font-semibold text-japandi-text">Maintenance Overview</h3>
            <HorizontalBarChart :items="maintenanceByStatus" />
            <div class="mt-4 border-t border-japandi-surface pt-3">
              <div class="flex items-center justify-between text-sm">
                <span class="text-japandi-muted">Total requests</span>
                <span class="font-semibold text-japandi-text">{{ maintenanceStore.requests.length }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Collection Rate by Unit -->
        <div v-if="collectionByUnit.length > 0" class="mb-6 rounded-2xl bg-white p-5 shadow-sm">
          <h3 class="mb-4 text-base font-semibold text-japandi-text">Collection Rate by Unit</h3>
          <HorizontalBarChart :items="collectionByUnit" />
          <p class="mt-3 text-xs text-japandi-muted">Percentage of total billed amount that has been collected</p>
        </div>

        <!-- Quick Actions - mobile only -->
        <div class="mb-6 md:hidden">
          <h2 class="mb-3 text-base font-semibold text-japandi-text">Quick Actions</h2>
          <div class="grid grid-cols-3 gap-3">
            <button @click="router.push('/properties')" class="flex flex-col items-center gap-2 rounded-2xl bg-japandi-surface p-4 transition-all active:scale-95">
              <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-japandi-primary-tint">
                <PhBuildings :size="20" weight="light" class="text-japandi-primary" />
              </div>
              <span class="text-xs font-medium text-japandi-text">View Units</span>
            </button>
            <button @click="router.push('/maintenance')" class="flex flex-col items-center gap-2 rounded-2xl bg-japandi-surface p-4 transition-all active:scale-95">
              <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-japandi-accent-tint">
                <PhWrench :size="20" weight="light" class="text-japandi-accent" />
              </div>
              <span class="text-xs font-medium text-japandi-text">Repairs</span>
            </button>
            <button @click="router.push('/ledger')" class="flex flex-col items-center gap-2 rounded-2xl bg-japandi-surface p-4 transition-all active:scale-95">
              <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-japandi-danger-tint">
                <PhCurrencyDollar :size="20" weight="light" class="text-japandi-danger" />
              </div>
              <span class="text-xs font-medium text-japandi-text">Ledger</span>
            </button>
          </div>
        </div>

        <!-- Recent Activity -->
        <div class="mb-6">
          <h2 class="mb-3 text-base font-semibold text-japandi-text">Recent Activity</h2>
          <div v-if="recentActivity.length === 0" class="py-6 text-center text-sm text-japandi-muted">
            No recent activity yet.
          </div>
          <div v-else class="space-y-1">
            <div v-for="item in recentActivity" :key="item.id" class="flex items-center gap-3 rounded-xl px-1 py-3">
              <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-japandi-surface">
                <component :is="item.icon" :size="16" weight="light" :class="item.color" />
              </div>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm text-japandi-text">{{ item.title }}</p>
              </div>
              <p class="shrink-0 text-sm text-japandi-muted">{{ formatTime(item.time) }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT COLUMN (desktop only) -->
      <div class="hidden lg:block">
        <!-- Pending Maintenance -->
        <div class="mb-6 rounded-2xl bg-white p-5 shadow-sm">
          <div class="mb-4 flex items-center justify-between">
            <h3 class="text-base font-semibold text-japandi-text">Pending Repairs</h3>
            <button @click="router.push('/maintenance')" class="text-sm font-medium text-japandi-primary">
              View All <PhArrowRight :size="10" weight="bold" class="inline" />
            </button>
          </div>
          <div v-if="pendingMaintenance.length === 0" class="py-4 text-center text-sm text-japandi-muted">
            <PhCheckCircle :size="24" weight="light" class="mx-auto mb-1 text-japandi-primary" />
            All clear!
          </div>
          <div v-else class="space-y-3">
            <div v-for="req in pendingMaintenance.slice(0, 5)" :key="req.id" class="flex items-start gap-3">
              <div class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" :class="req.priority === 'urgent' ? 'bg-japandi-danger-tint' : 'bg-japandi-accent-tint'">
                <PhWrench :size="14" weight="light" :class="req.priority === 'urgent' ? 'text-japandi-danger' : 'text-japandi-accent'" />
              </div>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium text-japandi-text">{{ req.title }}</p>
                <p class="text-sm text-japandi-muted">{{ req.units?.name }}</p>
              </div>
              <span class="mt-0.5 shrink-0 rounded-full px-3 py-1 text-xs font-semibold" :class="req.status === 'in_progress' ? 'bg-japandi-accent-badge text-japandi-accent' : 'bg-japandi-danger-badge text-japandi-danger'">
                {{ req.status === 'in_progress' ? 'Active' : 'Pending' }}
              </span>
            </div>
          </div>
        </div>

        <!-- Recent Units -->
        <div class="mb-6 rounded-2xl bg-white p-5 shadow-sm">
          <div class="mb-4 flex items-center justify-between">
            <h3 class="text-base font-semibold text-japandi-text">Units</h3>
            <button @click="router.push('/properties')" class="text-sm font-medium text-japandi-primary">
              View All <PhArrowRight :size="10" weight="bold" class="inline" />
            </button>
          </div>
          <div v-if="recentUnits.length === 0" class="py-4 text-center text-sm text-japandi-muted">No units yet.</div>
          <div v-else class="space-y-2">
            <button
              v-for="u in recentUnits"
              :key="u.id"
              @click="router.push(`/unit/${u.id}`)"
              class="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-japandi-surface"
            >
              <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-japandi-bg">
                <PhHouse :size="14" weight="light" class="text-japandi-primary" />
              </div>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium text-japandi-text">{{ u.name }}</p>
                <p class="text-sm text-japandi-muted">{{ u.tenants?.[0]?.name || 'Vacant' }}</p>
              </div>
              <span
                class="shrink-0 rounded-full px-3 py-1 text-xs font-semibold"
                :class="u.status === 'occupied' ? 'bg-japandi-primary-tint text-japandi-primary' : 'bg-japandi-surface text-japandi-muted'"
              >
                {{ u.status }}
              </span>
            </button>
          </div>
        </div>

        <!-- Unpaid Bills -->
        <div class="rounded-2xl bg-white p-5 shadow-sm">
          <div class="mb-4 flex items-center justify-between">
            <h3 class="text-base font-semibold text-japandi-text">Unpaid Bills</h3>
            <button @click="router.push('/ledger')" class="text-sm font-medium text-japandi-primary">
              View All <PhArrowRight :size="10" weight="bold" class="inline" />
            </button>
          </div>
          <div v-if="unpaidReadings.length === 0" class="py-4 text-center text-sm text-japandi-muted">
            <PhCheckCircle :size="24" weight="light" class="mx-auto mb-1 text-japandi-primary" />
            All caught up!
          </div>
          <div v-else class="space-y-2">
            <div v-for="r in unpaidReadings.slice(0, 5)" :key="r.id" class="flex items-center justify-between rounded-xl px-2 py-2">
              <div>
                <p class="text-sm font-medium text-japandi-text">{{ r.unitName }}</p>
                <p class="text-sm text-japandi-muted">{{ new Date(r.created_at).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' }) }}</p>
              </div>
              <span class="text-sm font-bold text-japandi-danger">₱{{ r.total_bill?.toLocaleString() }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Pending Maintenance - mobile/tablet only -->
    <div v-if="pendingMaintenance.length > 0" class="mb-6 lg:hidden">
      <div class="mb-3 flex items-center justify-between">
        <h2 class="text-base font-semibold text-japandi-text">Pending Repairs</h2>
        <button @click="router.push('/maintenance')" class="text-sm font-medium text-japandi-primary">
          View All <PhArrowRight :size="12" weight="bold" class="inline" />
        </button>
      </div>
      <div class="space-y-2">
        <div v-for="req in pendingMaintenance.slice(0, 3)" :key="req.id" class="flex items-center gap-3 rounded-2xl bg-japandi-surface p-4">
          <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl" :class="req.priority === 'urgent' ? 'bg-japandi-danger-tint' : 'bg-japandi-accent-tint'">
            <PhWrench :size="18" weight="light" :class="req.priority === 'urgent' ? 'text-japandi-danger' : 'text-japandi-accent'" />
          </div>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-japandi-text">{{ req.title }}</p>
            <p class="text-sm text-japandi-muted">{{ req.units?.name }} &middot; {{ req.priority }}</p>
          </div>
          <span class="shrink-0 rounded-full px-3 py-1 text-xs font-semibold" :class="req.status === 'in_progress' ? 'bg-japandi-accent-badge text-japandi-accent' : 'bg-japandi-surface text-japandi-muted'">
            {{ req.status === 'in_progress' ? 'In Progress' : 'Pending' }}
          </span>
        </div>
      </div>
    </div>
  </PageLayout>
</template>
