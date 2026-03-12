<script setup>
import { onMounted, onUnmounted, computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUnitsStore } from '@/stores/units'
import { useReadingsStore } from '@/stores/readings'
import { useTenantsStore } from '@/stores/tenants'
import { useProfileStore } from '@/stores/profile'
import { buildBillMessage, buildReceipt, shareViaViber, shareViaMessenger, shareOrCopy } from '@/lib/billing'
import { PhLightning, PhDrop, PhCurrencyDollar, PhShareNetwork, PhUserPlus, PhTrash, PhReceipt, PhChatCircleDots } from '@phosphor-icons/vue'
import PageLayout from '@/components/ui/PageLayout.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import SkeletonLoader from '@/components/ui/SkeletonLoader.vue'

const route = useRoute()
const router = useRouter()
const unitsStore = useUnitsStore()
const readingsStore = useReadingsStore()
const tenantsStore = useTenantsStore()

const profileStore = useProfileStore()

const unit = computed(() => unitsStore.units.find((u) => u.id === route.params.id))
const shareMenuId = ref(null)

const showTenantForm = ref(false)
const tenantName = ref('')
const tenantPhone = ref('')
const tenantLoading = ref(false)

onMounted(async () => {
  if (unitsStore.units.length === 0) await unitsStore.fetchUnits()
  await readingsStore.fetchReadings(route.params.id)
  await tenantsStore.fetchTenants(route.params.id)
  readingsStore.subscribeRealtime(route.params.id)
})

onUnmounted(() => {
  readingsStore.unsubscribeRealtime()
})

async function addTenant() {
  tenantLoading.value = true
  try {
    await tenantsStore.createTenant({
      unit_id: route.params.id,
      name: tenantName.value,
      phone: tenantPhone.value || null,
    })
    await unitsStore.updateUnit(route.params.id, { status: 'occupied' })
    tenantName.value = ''
    tenantPhone.value = ''
    showTenantForm.value = false
  } catch (e) {
    console.error(e)
  } finally {
    tenantLoading.value = false
  }
}

async function removeTenant(id) {
  await tenantsStore.deleteTenant(id)
  if (tenantsStore.tenants.length === 0) {
    await unitsStore.updateUnit(route.params.id, { status: 'vacant' })
  }
}

function getReadingContext(reading) {
  const name = tenantsStore.tenants[0]?.name || unit.value?.tenants?.[0]?.name || 'Tenant'
  const month = new Date(reading.created_at).toLocaleDateString('en-PH', { month: 'long', year: 'numeric' })
  const gcashNumber = profileStore.profile?.gcash_number || null
  return { name, month, gcashNumber }
}

function getBillMessage(reading) {
  const { name, month, gcashNumber } = getReadingContext(reading)
  return buildBillMessage({
    tenantName: name,
    month,
    baseRent: unit.value.base_rent,
    electricCost: reading.electric_cost,
    waterCost: reading.water_cost,
    totalBill: reading.total_bill,
    gcashNumber,
  })
}

function toggleShareMenu(readingId) {
  shareMenuId.value = shareMenuId.value === readingId ? null : readingId
}

function handleShareViber(reading) {
  shareViaViber(getBillMessage(reading))
  shareMenuId.value = null
}

function handleShareMessenger(reading) {
  shareViaMessenger(getBillMessage(reading))
  shareMenuId.value = null
}

async function handleShareReceipt(reading) {
  const { name, month, gcashNumber } = getReadingContext(reading)
  const receipt = buildReceipt({
    unitName: unit.value.name,
    tenantName: name,
    month,
    baseRent: unit.value.base_rent,
    electricCost: reading.electric_cost,
    waterCost: reading.water_cost,
    totalBill: reading.total_bill,
    prevElectric: reading.prev_electric,
    currElectric: reading.curr_electric,
    prevWater: reading.prev_water,
    currWater: reading.curr_water,
    electricRate: unit.value.electric_rate,
    waterRate: unit.value.water_rate,
    isPaid: reading.is_paid,
    paidAt: reading.paid_at,
    gcashNumber,
  })
  await shareOrCopy('RentPH Receipt', receipt)
  shareMenuId.value = null
}

async function togglePaid(reading) {
  if (!reading.is_paid) await readingsStore.markAsPaid(reading.id)
}
</script>

<template>
  <PageLayout>
    <PageHeader
      :title="unit?.name || ''"
      :subtitle="tenantsStore.tenants[0]?.name || unit?.tenants?.[0]?.name || 'Vacant'"
      backTo="/properties"
    />

    <!-- Desktop: 2-column layout -->
    <div class="lg:grid lg:grid-cols-3 lg:gap-6">

      <!-- LEFT: Unit info + Tenant -->
      <div class="lg:col-span-1">
        <!-- Unit Info -->
        <div class="mb-6 grid grid-cols-3 gap-3 lg:grid-cols-1">
          <div class="rounded-2xl bg-japandi-surface p-4 text-center lg:text-left">
            <PhCurrencyDollar :size="20" weight="light" class="mx-auto mb-1 text-japandi-primary lg:mx-0" />
            <p class="text-sm text-japandi-muted">Base Rent</p>
            <p class="font-bold text-japandi-text">₱{{ unit?.base_rent?.toLocaleString() }}</p>
          </div>
          <div class="rounded-2xl bg-japandi-surface p-4 text-center lg:text-left">
            <PhLightning :size="20" weight="light" class="mx-auto mb-1 text-japandi-accent lg:mx-0" />
            <p class="text-sm text-japandi-muted">Elec Rate</p>
            <p class="font-bold text-japandi-text">₱{{ unit?.electric_rate }}/kWh</p>
          </div>
          <div class="rounded-2xl bg-japandi-surface p-4 text-center lg:text-left">
            <PhDrop :size="20" weight="light" class="mx-auto mb-1 text-blue-400 lg:mx-0" />
            <p class="text-sm text-japandi-muted">Water Rate</p>
            <p class="font-bold text-japandi-text">₱{{ unit?.water_rate }}/cbm</p>
          </div>
        </div>

        <!-- Tenant Section -->
        <div class="mb-6">
          <div class="mb-3 flex items-center justify-between">
            <h2 class="text-base font-semibold text-japandi-text">Tenant</h2>
            <button
              v-if="!showTenantForm"
              @click="showTenantForm = true"
              class="flex items-center gap-1 rounded-lg bg-japandi-surface px-3 py-1.5 text-xs font-medium text-japandi-muted transition-colors hover:text-japandi-text"
            >
              <PhUserPlus :size="14" weight="light" /> Add
            </button>
          </div>

          <div v-if="tenantsStore.tenants.length > 0" class="space-y-2">
            <div
              v-for="tenant in tenantsStore.tenants"
              :key="tenant.id"
              class="flex items-center justify-between rounded-2xl bg-japandi-surface p-4"
            >
              <div>
                <p class="font-medium text-japandi-text">{{ tenant.name }}</p>
                <p v-if="tenant.phone" class="text-base text-japandi-muted">{{ tenant.phone }}</p>
              </div>
              <button @click="removeTenant(tenant.id)" class="rounded-lg p-2 text-japandi-muted transition-colors hover:text-japandi-danger">
                <PhTrash :size="16" weight="light" />
              </button>
            </div>
          </div>

          <p v-else-if="!showTenantForm" class="text-base text-japandi-muted">No tenant assigned.</p>

          <div v-if="showTenantForm" class="mt-2 space-y-3 rounded-2xl bg-japandi-surface p-4">
            <AppInput v-model="tenantName" label="Tenant Name" placeholder="Juan Dela Cruz" :required="true" :maxlength="100" />
            <AppInput v-model="tenantPhone" label="Phone Number" type="tel" placeholder="09171234567" />
            <div class="flex gap-2">
              <AppButton variant="secondary" @click="showTenantForm = false" :full="true">Cancel</AppButton>
              <AppButton @click="addTenant" :disabled="!tenantName || tenantLoading" :full="true">
                {{ tenantLoading ? 'Saving...' : 'Save' }}
              </AppButton>
            </div>
          </div>
        </div>

        <!-- Add Reading Button -->
        <AppButton @click="router.push(`/unit/${unit?.id}/reading`)" class="mb-6">
          Add New Reading
        </AppButton>
      </div>

      <!-- RIGHT: Billing History -->
      <div class="lg:col-span-2">
        <h2 class="mb-3 text-base font-semibold text-japandi-text">Billing History</h2>

        <div v-if="readingsStore.loading" class="space-y-3">
          <div v-for="i in 3" :key="i" class="rounded-2xl bg-japandi-surface p-4">
            <div class="mb-2 flex items-center justify-between">
              <div class="skeleton h-3.5 w-28 rounded"></div>
              <div class="skeleton h-6 w-16 rounded-full"></div>
            </div>
            <div class="mb-3 grid grid-cols-2 gap-2">
              <div class="skeleton h-3 w-24 rounded" :style="{ animationDelay: i * 0.1 + 's' }"></div>
              <div class="skeleton h-3 w-20 rounded" :style="{ animationDelay: i * 0.1 + 0.05 + 's' }"></div>
            </div>
            <div class="flex items-center justify-between border-t border-japandi-bg pt-2">
              <div class="skeleton h-4 w-24 rounded"></div>
              <div class="skeleton h-8 w-8 rounded-lg"></div>
            </div>
          </div>
        </div>

        <div v-else-if="readingsStore.readings.length === 0" class="py-8 text-center text-japandi-muted">
          No readings yet. Add your first meter reading.
        </div>

        <!-- Readings: 1 col mobile, 2 cols on wide desktop -->
        <div v-else class="animate-fade-in grid gap-3 pb-6 xl:grid-cols-2">
          <div
            v-for="reading in readingsStore.readings"
            :key="reading.id"
            class="rounded-2xl bg-japandi-surface p-4 lg:bg-white lg:shadow-sm"
          >
            <div class="mb-2 flex items-center justify-between">
              <p class="text-sm font-medium text-japandi-text">
                {{ new Date(reading.created_at).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }) }}
              </p>
              <button
                @click="togglePaid(reading)"
                class="rounded-full px-3 py-1 text-xs font-semibold"
                :class="reading.is_paid ? 'bg-japandi-primary text-white' : 'bg-japandi-danger-badge text-japandi-danger'"
              >
                {{ reading.is_paid ? 'Paid' : 'Unpaid' }}
              </button>
            </div>

            <div class="mb-3 grid grid-cols-2 gap-2 text-sm">
              <div>
                <span class="text-japandi-muted">Electric:</span>
                <span class="ml-1 font-medium">₱{{ reading.electric_cost?.toLocaleString() }}</span>
              </div>
              <div>
                <span class="text-japandi-muted">Water:</span>
                <span class="ml-1 font-medium">₱{{ reading.water_cost?.toLocaleString() }}</span>
              </div>
            </div>

            <div class="flex items-center justify-between border-t border-japandi-bg pt-2">
              <p class="font-bold text-japandi-primary">Total: ₱{{ reading.total_bill?.toLocaleString() }}</p>
              <div class="relative">
                <button
                  @click="toggleShareMenu(reading.id)"
                  class="rounded-lg bg-japandi-bg p-2 text-japandi-muted transition-colors hover:text-japandi-primary"
                >
                  <PhShareNetwork :size="18" weight="light" />
                </button>
                <div
                  v-if="shareMenuId === reading.id"
                  class="absolute right-0 bottom-full z-10 mb-1 w-48 rounded-xl bg-white p-1.5 shadow-lg"
                >
                  <button @click="handleShareViber(reading)" class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-japandi-text hover:bg-japandi-surface">
                    <PhChatCircleDots :size="16" weight="light" /> Viber
                  </button>
                  <button @click="handleShareMessenger(reading)" class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-japandi-text hover:bg-japandi-surface">
                    <PhChatCircleDots :size="16" weight="light" /> Messenger
                  </button>
                  <button @click="handleShareReceipt(reading)" class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-japandi-text hover:bg-japandi-surface">
                    <PhReceipt :size="16" weight="light" /> Receipt
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </PageLayout>
</template>
