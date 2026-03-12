<script setup>
import { ref } from 'vue'
import { useUnitsStore } from '@/stores/units'
import { PhX } from '@phosphor-icons/vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppButton from '@/components/ui/AppButton.vue'

const emit = defineEmits(['close'])
const unitsStore = useUnitsStore()

const name = ref('')
const baseRent = ref('')
const electricRate = ref('11.5')
const waterRate = ref('25')
const loading = ref(false)

async function handleSubmit() {
  loading.value = true
  try {
    await unitsStore.createUnit({
      name: name.value,
      base_rent: Number(baseRent.value),
      electric_rate: Number(electricRate.value),
      water_rate: Number(waterRate.value),
      status: 'vacant',
    })
    emit('close')
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-end justify-center bg-black/30" @click.self="emit('close')">
    <div class="w-full max-w-lg rounded-t-3xl bg-japandi-bg px-6 pb-8 pt-4">
      <!-- Handle -->
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-xl font-bold text-japandi-text">Add Unit</h2>
        <button @click="emit('close')" class="rounded-xl bg-japandi-surface p-2 text-japandi-muted">
          <PhX :size="18" weight="light" />
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <AppInput v-model="name" label="Unit Name" placeholder="e.g. Room 101" :required="true" :maxlength="50" />
        <AppInput v-model="baseRent" label="Base Rent (₱)" type="number" placeholder="5000" :required="true" :min="0" :max="999999" />
        <div class="grid grid-cols-2 gap-3">
          <AppInput v-model="electricRate" label="Electric Rate (₱/kWh)" type="number" step="0.01" :min="0" :max="100" />
          <AppInput v-model="waterRate" label="Water Rate (₱/cbm)" type="number" step="0.01" :min="0" :max="100" />
        </div>

        <AppButton type="submit" :disabled="loading">
          {{ loading ? 'Saving...' : 'Add Unit' }}
        </AppButton>
      </form>
    </div>
  </div>
</template>
