<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUnitsStore } from '@/stores/units'
import { useReadingsStore } from '@/stores/readings'
import { PhLightning, PhDrop } from '@phosphor-icons/vue'
import PageLayout from '@/components/ui/PageLayout.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppButton from '@/components/ui/AppButton.vue'

const route = useRoute()
const router = useRouter()
const unitsStore = useUnitsStore()
const readingsStore = useReadingsStore()

const step = ref(1)
const loading = ref(false)

const currElectric = ref('')
const currWater = ref('')
const prevElectric = ref(0)
const prevWater = ref(0)

const unit = computed(() => unitsStore.units.find((u) => u.id === route.params.id))

const electricCost = computed(() => {
  const usage = Number(currElectric.value) - prevElectric.value
  return usage > 0 ? usage * (unit.value?.electric_rate || 0) : 0
})

const waterCost = computed(() => {
  const usage = Number(currWater.value) - prevWater.value
  return usage > 0 ? usage * (unit.value?.water_rate || 0) : 0
})

const totalBill = computed(() => (unit.value?.base_rent || 0) + electricCost.value + waterCost.value)

onMounted(async () => {
  if (unitsStore.units.length === 0) await unitsStore.fetchUnits()
  const latest = await readingsStore.getLatestReading(route.params.id)
  if (latest) {
    prevElectric.value = latest.curr_electric || 0
    prevWater.value = latest.curr_water || 0
  }
})

async function handleSubmit() {
  loading.value = true
  try {
    await readingsStore.createReading({
      unit_id: route.params.id,
      prev_electric: prevElectric.value,
      curr_electric: Number(currElectric.value),
      prev_water: prevWater.value,
      curr_water: Number(currWater.value),
      electric_cost: electricCost.value,
      water_cost: waterCost.value,
      total_bill: totalBill.value,
      is_paid: false,
    })
    router.push(`/unit/${route.params.id}`)
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <PageLayout pb="pb-32 md:pb-8">
    <div class="mx-auto max-w-xl">
      <PageHeader title="New Reading" :subtitle="unit?.name" :backTo="`/unit/${route.params.id}`" />

      <!-- Desktop: side by side, Mobile: steps -->
      <div class="lg:grid lg:grid-cols-2 lg:gap-6">

        <!-- Electric -->
        <div :class="step === 1 ? '' : 'hidden lg:block'">
          <!-- Step indicator (mobile only) -->
          <div class="mb-6 flex items-center gap-2 lg:hidden">
            <div class="flex h-8 flex-1 items-center justify-center rounded-full text-sm font-medium" :class="step === 1 ? 'bg-japandi-primary text-white' : 'bg-japandi-surface text-japandi-muted'">
              <PhLightning :size="14" weight="light" class="mr-1" /> Electric
            </div>
            <div class="flex h-8 flex-1 items-center justify-center rounded-full text-sm font-medium" :class="step === 2 ? 'bg-japandi-primary text-white' : 'bg-japandi-surface text-japandi-muted'">
              <PhDrop :size="14" weight="light" class="mr-1" /> Water
            </div>
          </div>

          <div class="space-y-4">
            <h3 class="hidden text-base font-semibold text-japandi-text lg:block">
              <PhLightning :size="16" weight="light" class="mr-1 inline text-japandi-accent" /> Electric Reading
            </h3>
            <div class="rounded-2xl bg-japandi-surface p-5">
              <p class="mb-1 text-base text-japandi-muted">Previous Reading</p>
              <p class="text-2xl font-bold text-japandi-text">{{ prevElectric }} kWh</p>
            </div>
            <AppInput v-model="currElectric" label="Current Reading (kWh)" type="number" inputmode="decimal" placeholder="0" size="lg" :autofocus="true" :min="0" :max="999999" :required="true" />
            <AppButton @click="step = 2" :disabled="!currElectric" class="lg:hidden">
              Next: Water Reading
            </AppButton>
          </div>
        </div>

        <!-- Water -->
        <div :class="step === 2 ? '' : 'hidden lg:block'">
          <div class="space-y-4">
            <h3 class="hidden text-base font-semibold text-japandi-text lg:block">
              <PhDrop :size="16" weight="light" class="mr-1 inline text-blue-400" /> Water Reading
            </h3>
            <div class="rounded-2xl bg-japandi-surface p-5">
              <p class="mb-1 text-base text-japandi-muted">Previous Reading</p>
              <p class="text-2xl font-bold text-japandi-text">{{ prevWater }} cbm</p>
            </div>
            <AppInput v-model="currWater" label="Current Reading (cbm)" type="number" inputmode="decimal" placeholder="0" size="lg" :min="0" :max="999999" :required="true" />

            <!-- Mobile: Back/Save -->
            <div class="flex gap-3 lg:hidden">
              <AppButton variant="secondary" @click="step = 1" :full="true">Back</AppButton>
              <AppButton @click="handleSubmit" :disabled="!currWater || loading" :full="true">Save Reading</AppButton>
            </div>

            <!-- Desktop: single Save -->
            <AppButton @click="handleSubmit" :disabled="!currElectric || !currWater || loading" class="hidden lg:block">
              Save Reading
            </AppButton>
          </div>
        </div>
      </div>

      <!-- Sticky Total Preview -->
      <div class="fixed bottom-0 left-0 right-0 border-t border-japandi-surface bg-japandi-bg px-6 py-4 md:left-16 lg:left-60">
        <div class="mx-auto flex max-w-xl items-center justify-between">
          <div class="text-base text-japandi-muted">
            <p>Rent: ₱{{ unit?.base_rent?.toLocaleString() }}</p>
            <p>Elec: ₱{{ electricCost.toLocaleString() }} | Water: ₱{{ waterCost.toLocaleString() }}</p>
          </div>
          <p class="text-2xl font-bold text-japandi-primary">₱{{ totalBill.toLocaleString() }}</p>
        </div>
      </div>
    </div>
  </PageLayout>
</template>
