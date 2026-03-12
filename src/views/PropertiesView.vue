<script setup>
import { onMounted, onUnmounted, computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePropertiesStore } from '@/stores/properties'
import { useUnitsStore } from '@/stores/units'
import { PhPlus, PhMagnifyingGlass, PhEye, PhPencilSimple, PhTrash, PhX, PhBuildings } from '@phosphor-icons/vue'
import PageLayout from '@/components/ui/PageLayout.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppButton from '@/components/ui/AppButton.vue'
import SkeletonLoader from '@/components/ui/SkeletonLoader.vue'

const propertiesStore = usePropertiesStore()
const unitsStore = useUnitsStore()
const router = useRouter()

const searchQuery = ref('')
const activeFilter = ref('all')

// Tabs
const activeTab = ref('properties')

// Property modal
const showPropertyModal = ref(false)
const editingProperty = ref(null)
const propertyForm = ref({ name: '', type: 'apartment', address_line: '', barangay: '', city: '', province: '', zip_code: '' })
const propertySaving = ref(false)
const confirmDeletePropertyId = ref(null)

// Property search
const propertySearch = ref('')

// Unit modal
const showUnitModal = ref(false)
const unitForm = ref({ name: '', base_rent: '', electric_rate: '11.5', water_rate: '25', property_id: '' })
const unitSaving = ref(false)

const propertyTypes = [
  { key: 'apartment', label: 'Apartment' },
  { key: 'house', label: 'House' },
  { key: 'pad', label: 'Pad' },
  { key: 'condo', label: 'Condo' },
  { key: 'dormitory', label: 'Dormitory' },
  { key: 'other', label: 'Other' },
]

const typeLabels = {
  apartment: 'Apartment',
  house: 'House',
  pad: 'Pad',
  condo: 'Condo',
  dormitory: 'Dormitory',
  other: 'Other',
}

const filters = [
  { key: 'all', label: 'All' },
  { key: 'occupied', label: 'Occupied' },
  { key: 'vacant', label: 'Vacant' },
  { key: 'maintenance', label: 'Maintenance' },
]

const statusStyle = {
  occupied: 'bg-japandi-primary-badge text-japandi-primary',
  vacant: 'bg-japandi-surface text-japandi-muted',
  reserved: 'bg-japandi-accent-badge text-japandi-accent',
  maintenance: 'bg-japandi-danger-badge text-japandi-danger',
}

// Filtered properties
const filteredProperties = computed(() => {
  if (!propertySearch.value) return propertiesStore.properties
  const q = propertySearch.value.toLowerCase()
  return propertiesStore.properties.filter((p) =>
    p.name.toLowerCase().includes(q) ||
    p.type?.toLowerCase().includes(q) ||
    p.city?.toLowerCase().includes(q) ||
    p.province?.toLowerCase().includes(q) ||
    p.barangay?.toLowerCase().includes(q)
  )
})

// All units across all properties + unassigned
const allUnits = computed(() => {
  const fromProperties = propertiesStore.properties.flatMap((p) =>
    (p.units || []).map((u) => ({ ...u, propertyName: p.name, propertyType: p.type }))
  )
  const propertyUnitIds = new Set(fromProperties.map((u) => u.id))
  const unassigned = unitsStore.units
    .filter((u) => !u.property_id || !propertyUnitIds.has(u.id))
    .map((u) => ({ ...u, propertyName: 'Unassigned', propertyType: null }))
  return [...fromProperties, ...unassigned.filter((u) => !propertyUnitIds.has(u.id))]
})

const filteredUnits = computed(() => {
  let list = allUnits.value
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter((u) =>
      u.name.toLowerCase().includes(q) ||
      u.propertyName?.toLowerCase().includes(q) ||
      u.tenants?.some((t) => t.name.toLowerCase().includes(q))
    )
  }
  if (activeFilter.value !== 'all') {
    list = list.filter((u) => u.status === activeFilter.value)
  }
  return list
})

const filterCounts = computed(() => ({
  all: allUnits.value.length,
  occupied: allUnits.value.filter((u) => u.status === 'occupied').length,
  vacant: allUnits.value.filter((u) => u.status === 'vacant').length,
  maintenance: allUnits.value.filter((u) => u.status === 'maintenance').length,
}))

function formatAddress(p) {
  return [p.address_line, p.barangay, p.city, p.province, p.zip_code].filter(Boolean).join(', ') || p.address || '—'
}

onMounted(() => {
  propertiesStore.fetchProperties()
  propertiesStore.subscribeRealtime()
  if (unitsStore.units.length === 0) unitsStore.fetchUnits()
  unitsStore.subscribeRealtime()
})

onUnmounted(() => {
  propertiesStore.unsubscribeRealtime()
  unitsStore.unsubscribeRealtime()
})

// --- Property CRUD ---
function openCreateProperty() {
  editingProperty.value = null
  propertyForm.value = { name: '', type: 'apartment', address_line: '', barangay: '', city: '', province: '', zip_code: '' }
  showPropertyModal.value = true
}

function openEditProperty(property) {
  editingProperty.value = property
  propertyForm.value = {
    name: property.name,
    type: property.type,
    address_line: property.address_line || property.address || '',
    barangay: property.barangay || '',
    city: property.city || '',
    province: property.province || '',
    zip_code: property.zip_code || '',
  }
  showPropertyModal.value = true
}

async function handleSaveProperty() {
  propertySaving.value = true
  try {
    const payload = {
      name: propertyForm.value.name,
      type: propertyForm.value.type,
      address_line: propertyForm.value.address_line || null,
      barangay: propertyForm.value.barangay || null,
      city: propertyForm.value.city || null,
      province: propertyForm.value.province || null,
      zip_code: propertyForm.value.zip_code || null,
      // Also build the legacy address field for backward compat
      address: [propertyForm.value.address_line, propertyForm.value.barangay, propertyForm.value.city, propertyForm.value.province, propertyForm.value.zip_code].filter(Boolean).join(', ') || null,
    }
    if (editingProperty.value) {
      await propertiesStore.updateProperty(editingProperty.value.id, payload)
    } else {
      await propertiesStore.createProperty(payload)
    }
    showPropertyModal.value = false
  } catch (e) {
    console.error(e)
  } finally {
    propertySaving.value = false
  }
}

async function handleDeleteProperty(id) {
  await propertiesStore.deleteProperty(id)
  confirmDeletePropertyId.value = null
}

// --- Unit CRUD ---
function openCreateUnit(propertyId) {
  unitForm.value = { name: '', base_rent: '', electric_rate: '11.5', water_rate: '25', property_id: propertyId || '' }
  showUnitModal.value = true
}

async function handleSaveUnit() {
  unitSaving.value = true
  try {
    await unitsStore.createUnit({
      name: unitForm.value.name,
      base_rent: Number(unitForm.value.base_rent),
      electric_rate: Number(unitForm.value.electric_rate),
      water_rate: Number(unitForm.value.water_rate),
      property_id: unitForm.value.property_id || null,
      status: 'vacant',
    })
    showUnitModal.value = false
    await propertiesStore.fetchProperties()
  } catch (e) {
    console.error(e)
  } finally {
    unitSaving.value = false
  }
}
</script>

<template>
  <PageLayout>
    <!-- Header -->
    <div class="mb-4 flex items-center justify-between">
      <h1 class="text-2xl font-bold text-japandi-text lg:text-3xl">Properties</h1>
      <div class="flex gap-2">
        <button
          @click="openCreateProperty"
          class="flex items-center gap-1.5 rounded-xl bg-japandi-surface px-4 py-2 text-sm font-medium text-japandi-text transition-all active:scale-95 hover:bg-japandi-primary hover:text-white"
        >
          <PhPlus :size="16" weight="bold" /> Property
        </button>
        <button
          @click="openCreateUnit()"
          class="flex items-center gap-1.5 rounded-xl bg-japandi-primary px-4 py-2 text-sm font-medium text-white transition-all active:scale-95"
        >
          <PhPlus :size="16" weight="bold" /> Unit
        </button>
      </div>
    </div>

    <!-- Tabs: Properties / Units -->
    <div class="mb-5 flex gap-1 rounded-xl bg-japandi-surface p-1">
      <button
        @click="activeTab = 'properties'"
        class="flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-colors"
        :class="activeTab === 'properties' ? 'bg-white text-japandi-text shadow-sm' : 'text-japandi-muted'"
      >
        <PhBuildings :size="16" weight="light" /> Properties ({{ propertiesStore.properties.length }})
      </button>
      <button
        @click="activeTab = 'units'"
        class="flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-colors"
        :class="activeTab === 'units' ? 'bg-white text-japandi-text shadow-sm' : 'text-japandi-muted'"
      >
        Units ({{ allUnits.length }})
      </button>
    </div>

    <!-- ==================== PROPERTIES TAB ==================== -->
    <template v-if="activeTab === 'properties'">
      <!-- Search -->
      <div class="relative mb-5">
        <PhMagnifyingGlass :size="18" weight="light" class="absolute left-4 top-1/2 -translate-y-1/2 text-japandi-muted" />
        <input
          v-model="propertySearch"
          type="text"
          placeholder="Search by name, type, city, or province..."
          class="w-full rounded-xl border border-japandi-surface bg-white py-3 pl-11 pr-4 text-sm text-japandi-text outline-none focus:border-japandi-primary"
        />
      </div>

      <!-- Loading -->
      <SkeletonLoader v-if="propertiesStore.loading" variant="table" :rows="4" :cols="7" />

      <!-- Empty -->
      <EmptyState
        v-else-if="propertiesStore.properties.length === 0"
        title="No properties yet"
        description="Add your first property to organize your units."
      />

      <div v-else-if="filteredProperties.length === 0" class="py-12 text-center text-sm text-japandi-muted">
        No properties match your search.
      </div>

      <!-- Properties Table -->
      <div v-else class="animate-fade-in overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table class="w-full min-w-[780px] text-left text-sm">
          <thead>
            <tr class="border-b border-japandi-surface text-xs font-semibold uppercase tracking-wide text-japandi-muted">
              <th class="px-4 py-3">Property Name</th>
              <th class="px-4 py-3">Type</th>
              <th class="px-4 py-3">Address</th>
              <th class="px-4 py-3 text-center">Units</th>
              <th class="px-4 py-3 text-center">Occupied</th>
              <th class="px-4 py-3 text-center">Vacant</th>
              <th class="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-japandi-surface/50">
            <tr
              v-for="property in filteredProperties"
              :key="property.id"
              class="transition-colors hover:bg-japandi-bg/50"
            >
              <td class="px-4 py-3 font-medium text-japandi-text">{{ property.name }}</td>
              <td class="px-4 py-3 capitalize text-japandi-muted">{{ typeLabels[property.type] || property.type }}</td>
              <td class="max-w-[250px] px-4 py-3 text-japandi-muted">
                <p class="truncate">{{ formatAddress(property) }}</p>
              </td>
              <td class="px-4 py-3 text-center font-medium text-japandi-text">{{ property.units?.length || 0 }}</td>
              <td class="px-4 py-3 text-center text-japandi-primary">{{ property.units?.filter(u => u.status === 'occupied').length || 0 }}</td>
              <td class="px-4 py-3 text-center text-japandi-muted">{{ property.units?.filter(u => u.status !== 'occupied').length || 0 }}</td>
              <td class="px-4 py-3">
                <div class="flex items-center justify-center gap-1">
                  <button
                    @click="openCreateUnit(property.id)"
                    class="rounded-lg bg-japandi-surface px-2.5 py-1.5 text-xs font-medium text-japandi-primary transition-colors hover:bg-japandi-primary hover:text-white"
                  >
                    + Unit
                  </button>
                  <button
                    @click="openEditProperty(property)"
                    class="rounded-lg p-1.5 text-japandi-muted transition-colors hover:bg-japandi-surface hover:text-japandi-accent"
                    title="Edit"
                  >
                    <PhPencilSimple :size="16" weight="light" />
                  </button>
                  <button
                    v-if="confirmDeletePropertyId !== property.id"
                    @click="confirmDeletePropertyId = property.id"
                    class="rounded-lg p-1.5 text-japandi-muted transition-colors hover:bg-japandi-danger-tint hover:text-japandi-danger"
                    title="Delete"
                  >
                    <PhTrash :size="16" weight="light" />
                  </button>
                  <button
                    v-else
                    @click="handleDeleteProperty(property.id)"
                    class="rounded-lg bg-japandi-danger px-2 py-1 text-xs font-medium text-white transition-all active:scale-95"
                  >
                    Confirm
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <!-- ==================== UNITS TAB ==================== -->
    <template v-if="activeTab === 'units'">
      <!-- Search -->
      <div class="relative mb-4">
        <PhMagnifyingGlass :size="18" weight="light" class="absolute left-4 top-1/2 -translate-y-1/2 text-japandi-muted" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search units, properties, or tenants..."
          class="w-full rounded-xl border border-japandi-surface bg-white py-3 pl-11 pr-4 text-sm text-japandi-text outline-none focus:border-japandi-primary"
        />
      </div>

      <!-- Filters -->
      <div class="mb-5 flex gap-2 overflow-x-auto no-scrollbar">
        <button
          v-for="f in filters"
          :key="f.key"
          @click="activeFilter = f.key"
          class="shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors"
          :class="activeFilter === f.key
            ? 'bg-japandi-primary text-white'
            : 'bg-japandi-surface text-japandi-muted'"
        >
          {{ f.label }} ({{ filterCounts[f.key] }})
        </button>
      </div>

      <!-- Loading -->
      <SkeletonLoader v-if="propertiesStore.loading && unitsStore.loading" variant="table" :rows="5" :cols="8" />

      <!-- Empty -->
      <EmptyState
        v-else-if="allUnits.length === 0"
        title="No units yet"
        description="Create a property first, then add units to it."
      />

      <div v-else-if="filteredUnits.length === 0" class="py-12 text-center text-sm text-japandi-muted">
        No units match your search.
      </div>

      <!-- Units Table -->
      <div v-else class="animate-fade-in overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table class="w-full min-w-[740px] text-left text-sm">
          <thead>
            <tr class="border-b border-japandi-surface text-xs font-semibold uppercase tracking-wide text-japandi-muted">
              <th class="px-4 py-3">Unit Name</th>
              <th class="px-4 py-3">Property</th>
              <th class="px-4 py-3">Tenant</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3 text-right">Base Rent</th>
              <th class="px-4 py-3 text-right">Elec Rate</th>
              <th class="px-4 py-3 text-right">Water Rate</th>
              <th class="px-4 py-3 text-center">Action</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-japandi-surface/50">
            <tr
              v-for="unit in filteredUnits"
              :key="unit.id"
              class="cursor-pointer transition-colors hover:bg-japandi-bg/50"
              @click="router.push(`/unit/${unit.id}`)"
            >
              <td class="px-4 py-3 font-medium text-japandi-text">{{ unit.name }}</td>
              <td class="px-4 py-3 text-japandi-muted">
                <span v-if="unit.propertyName !== 'Unassigned'">{{ unit.propertyName }}</span>
                <span v-else class="text-xs italic">Unassigned</span>
              </td>
              <td class="px-4 py-3 text-japandi-muted">{{ unit.tenants?.[0]?.name || '—' }}</td>
              <td class="px-4 py-3">
                <span
                  class="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize"
                  :class="statusStyle[unit.status] || statusStyle.vacant"
                >
                  {{ unit.status || 'vacant' }}
                </span>
              </td>
              <td class="px-4 py-3 text-right font-medium text-japandi-text">₱{{ unit.base_rent?.toLocaleString() }}</td>
              <td class="px-4 py-3 text-right text-japandi-muted">₱{{ unit.electric_rate }}/kWh</td>
              <td class="px-4 py-3 text-right text-japandi-muted">₱{{ unit.water_rate }}/cbm</td>
              <td class="px-4 py-3 text-center">
                <button
                  @click.stop="router.push(`/unit/${unit.id}`)"
                  class="inline-flex items-center gap-1 rounded-lg bg-japandi-surface px-3 py-1.5 text-xs font-medium text-japandi-muted transition-colors hover:text-japandi-primary"
                >
                  <PhEye :size="14" weight="light" /> View
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <!-- Add/Edit Property Modal -->
    <Teleport to="body">
      <div
        v-if="showPropertyModal"
        class="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
        @click.self="showPropertyModal = false"
      >
        <div class="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
          <div class="mb-5 flex items-center justify-between">
            <h2 class="text-lg font-bold text-japandi-text">
              {{ editingProperty ? 'Edit Property' : 'Add Property' }}
            </h2>
            <button @click="showPropertyModal = false" class="rounded-lg p-1.5 text-japandi-muted transition-colors hover:text-japandi-text">
              <PhX :size="20" weight="light" />
            </button>
          </div>

          <div class="space-y-4">
            <AppInput v-model="propertyForm.name" label="Property Name" placeholder="e.g. Sunrise Apartments" :required="true" :maxlength="100" />

            <div>
              <label class="mb-1.5 flex items-baseline gap-1 text-base font-semibold text-japandi-text">
                Type <span class="text-xs text-japandi-danger">*</span>
              </label>
              <select
                v-model="propertyForm.type"
                class="w-full rounded-xl border border-japandi-muted/25 bg-white px-4 py-3 text-sm text-japandi-text outline-none transition-colors focus:border-japandi-primary focus:ring-1 focus:ring-japandi-primary/20"
              >
                <option v-for="t in propertyTypes" :key="t.key" :value="t.key">{{ t.label }}</option>
              </select>
            </div>

            <!-- Address Section -->
            <div class="border-t border-japandi-surface pt-4">
              <p class="mb-3 text-sm font-semibold text-japandi-text">Address</p>

              <div class="space-y-3">
                <AppInput v-model="propertyForm.address_line" label="Address Line" placeholder="e.g. 123 Rizal Street" :maxlength="150" />

                <AppInput v-model="propertyForm.barangay" label="Barangay" placeholder="e.g. Brgy. San Antonio" :maxlength="100" />

                <div class="grid grid-cols-2 gap-3">
                  <AppInput v-model="propertyForm.city" label="City / Municipality" placeholder="e.g. Makati City" :maxlength="100" />
                  <AppInput v-model="propertyForm.province" label="Province" placeholder="e.g. Metro Manila" :maxlength="100" />
                </div>

                <AppInput v-model="propertyForm.zip_code" label="ZIP Code" placeholder="e.g. 1200" :maxlength="10" pattern="^\d{4,10}$" />
              </div>
            </div>
          </div>

          <div class="mt-6 flex gap-3">
            <AppButton variant="secondary" @click="showPropertyModal = false" :full="true">Cancel</AppButton>
            <AppButton @click="handleSaveProperty" :disabled="!propertyForm.name || propertySaving" :full="true">
              {{ propertySaving ? 'Saving...' : editingProperty ? 'Update' : 'Add Property' }}
            </AppButton>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Add Unit Modal (desktop) / Bottomsheet (mobile) -->
    <Teleport to="body">
      <!-- Desktop -->
      <div
        v-if="showUnitModal"
        class="fixed inset-0 z-[100] hidden items-center justify-center bg-black/40 p-4 md:flex"
        @click.self="showUnitModal = false"
      >
        <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
          <div class="mb-5 flex items-center justify-between">
            <h2 class="text-lg font-bold text-japandi-text">Add Unit</h2>
            <button @click="showUnitModal = false" class="rounded-lg p-1.5 text-japandi-muted transition-colors hover:text-japandi-text">
              <PhX :size="20" weight="light" />
            </button>
          </div>

          <div class="space-y-4">
            <div>
              <label class="mb-1.5 block text-base font-semibold text-japandi-text">Property</label>
              <select
                v-model="unitForm.property_id"
                class="w-full rounded-xl border border-japandi-muted/25 bg-white px-4 py-3 text-sm text-japandi-text outline-none transition-colors focus:border-japandi-primary focus:ring-1 focus:ring-japandi-primary/20"
              >
                <option value="">— No property (standalone) —</option>
                <option v-for="p in propertiesStore.properties" :key="p.id" :value="p.id">
                  {{ p.name }} ({{ typeLabels[p.type] || p.type }})
                </option>
              </select>
            </div>
            <AppInput v-model="unitForm.name" label="Unit Name" placeholder="e.g. Room 101" :required="true" :maxlength="50" />
            <AppInput v-model="unitForm.base_rent" label="Base Rent (₱)" type="number" placeholder="5000" :required="true" :min="0" :max="999999" />
            <div class="grid grid-cols-2 gap-3">
              <AppInput v-model="unitForm.electric_rate" label="Electric Rate (₱/kWh)" type="number" step="0.01" :min="0" :max="100" />
              <AppInput v-model="unitForm.water_rate" label="Water Rate (₱/cbm)" type="number" step="0.01" :min="0" :max="100" />
            </div>
          </div>

          <div class="mt-6 flex gap-3">
            <AppButton variant="secondary" @click="showUnitModal = false" :full="true">Cancel</AppButton>
            <AppButton @click="handleSaveUnit" :disabled="!unitForm.name || !unitForm.base_rent || unitSaving" :full="true">
              {{ unitSaving ? 'Saving...' : 'Add Unit' }}
            </AppButton>
          </div>
        </div>
      </div>

      <!-- Mobile bottomsheet -->
      <div
        v-if="showUnitModal"
        class="fixed inset-0 z-[100] flex items-end justify-center bg-black/30 md:hidden"
        @click.self="showUnitModal = false"
      >
        <div class="w-full max-w-lg rounded-t-3xl bg-japandi-bg px-6 pb-8 pt-4">
          <div class="mb-4 flex items-center justify-between">
            <h2 class="text-xl font-bold text-japandi-text">Add Unit</h2>
            <button @click="showUnitModal = false" class="rounded-xl bg-japandi-surface p-2 text-japandi-muted">
              <PhX :size="18" weight="light" />
            </button>
          </div>

          <div class="space-y-4">
            <div>
              <label class="mb-1.5 block text-base font-semibold text-japandi-text">Property</label>
              <select
                v-model="unitForm.property_id"
                class="w-full rounded-xl border border-japandi-muted/25 bg-white px-4 py-3 text-sm text-japandi-text outline-none transition-colors focus:border-japandi-primary focus:ring-1 focus:ring-japandi-primary/20"
              >
                <option value="">— No property —</option>
                <option v-for="p in propertiesStore.properties" :key="p.id" :value="p.id">
                  {{ p.name }}
                </option>
              </select>
            </div>
            <AppInput v-model="unitForm.name" label="Unit Name" placeholder="e.g. Room 101" :required="true" :maxlength="50" />
            <AppInput v-model="unitForm.base_rent" label="Base Rent (₱)" type="number" placeholder="5000" :required="true" :min="0" :max="999999" />
            <div class="grid grid-cols-2 gap-3">
              <AppInput v-model="unitForm.electric_rate" label="Electric Rate (₱/kWh)" type="number" step="0.01" :min="0" :max="100" />
              <AppInput v-model="unitForm.water_rate" label="Water Rate (₱/cbm)" type="number" step="0.01" :min="0" :max="100" />
            </div>
          </div>

          <div class="mt-5">
            <AppButton @click="handleSaveUnit" :disabled="!unitForm.name || !unitForm.base_rent || unitSaving">
              {{ unitSaving ? 'Saving...' : 'Add Unit' }}
            </AppButton>
          </div>
        </div>
      </div>
    </Teleport>
  </PageLayout>
</template>
