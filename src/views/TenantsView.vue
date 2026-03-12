<script setup>
import { onMounted, computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useTenantsStore } from '@/stores/tenants'
import { useUnitsStore } from '@/stores/units'
import { PhMagnifyingGlass, PhEye, PhUsers, PhPlus, PhPencilSimple, PhTrash, PhX } from '@phosphor-icons/vue'
import PageLayout from '@/components/ui/PageLayout.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import AppButton from '@/components/ui/AppButton.vue'
import AppInput from '@/components/ui/AppInput.vue'
import SkeletonLoader from '@/components/ui/SkeletonLoader.vue'

const tenantsStore = useTenantsStore()
const unitsStore = useUnitsStore()
const router = useRouter()

const searchQuery = ref('')

// Modal state
const showModal = ref(false)
const editingTenant = ref(null)
const saving = ref(false)

// Form fields
const form = ref({
  name: '',
  phone: '',
  email: '',
  unit_id: '',
  move_in_date: '',
})

// Delete confirm
const confirmDeleteId = ref(null)

const filteredTenants = computed(() => {
  if (!searchQuery.value) return tenantsStore.tenants
  const q = searchQuery.value.toLowerCase()
  return tenantsStore.tenants.filter((t) =>
    t.name.toLowerCase().includes(q) ||
    t.phone?.toLowerCase().includes(q) ||
    t.email?.toLowerCase().includes(q) ||
    t.units?.name?.toLowerCase().includes(q)
  )
})

const availableUnits = computed(() => {
  // When editing, include the tenant's current unit even if occupied
  return unitsStore.units.filter((u) => {
    if (editingTenant.value && u.id === editingTenant.value.unit_id) return true
    return u.status === 'vacant'
  })
})

const statusStyle = {
  occupied: 'bg-japandi-primary-badge text-japandi-primary',
  vacant: 'bg-japandi-surface text-japandi-muted',
  reserved: 'bg-japandi-accent-badge text-japandi-accent',
  maintenance: 'bg-japandi-danger-badge text-japandi-danger',
}

function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })
}

function openCreate() {
  editingTenant.value = null
  form.value = { name: '', phone: '', email: '', unit_id: '', move_in_date: '' }
  showModal.value = true
}

function openEdit(tenant) {
  editingTenant.value = tenant
  form.value = {
    name: tenant.name,
    phone: tenant.phone || '',
    email: tenant.email || '',
    unit_id: tenant.unit_id || '',
    move_in_date: tenant.move_in_date || '',
  }
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingTenant.value = null
}

async function handleSave() {
  saving.value = true
  try {
    const payload = {
      name: form.value.name,
      phone: form.value.phone || null,
      email: form.value.email || null,
      unit_id: form.value.unit_id || null,
      move_in_date: form.value.move_in_date || null,
    }

    if (editingTenant.value) {
      const oldUnitId = editingTenant.value.unit_id
      await tenantsStore.updateTenant(editingTenant.value.id, payload)

      // Update unit statuses if property assignment changed
      if (oldUnitId && oldUnitId !== payload.unit_id) {
        // Check if old unit still has tenants
        const oldUnitStillHasTenants = tenantsStore.tenants.some(
          (t) => t.unit_id === oldUnitId && t.id !== editingTenant.value.id
        )
        if (!oldUnitStillHasTenants) {
          await unitsStore.updateUnit(oldUnitId, { status: 'vacant' })
        }
      }
      if (payload.unit_id && payload.unit_id !== oldUnitId) {
        await unitsStore.updateUnit(payload.unit_id, { status: 'occupied' })
      }
    } else {
      await tenantsStore.createTenant(payload)
      if (payload.unit_id) {
        await unitsStore.updateUnit(payload.unit_id, { status: 'occupied' })
      }
    }
    closeModal()
  } catch (e) {
    console.error(e)
  } finally {
    saving.value = false
  }
}

async function handleDelete(id) {
  const tenant = tenantsStore.tenants.find((t) => t.id === id)
  const unitId = tenant?.unit_id
  await tenantsStore.deleteTenant(id)
  confirmDeleteId.value = null

  // If the unit has no more tenants, mark vacant
  if (unitId) {
    const unitStillHasTenants = tenantsStore.tenants.some((t) => t.unit_id === unitId)
    if (!unitStillHasTenants) {
      await unitsStore.updateUnit(unitId, { status: 'vacant' })
    }
  }
}

onMounted(() => {
  tenantsStore.fetchAllTenants()
  if (unitsStore.units.length === 0) unitsStore.fetchUnits()
})
</script>

<template>
  <PageLayout>
    <!-- Header -->
    <div class="mb-4 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-japandi-text lg:text-3xl">Tenants</h1>
        <p class="mt-1 text-sm text-japandi-muted">{{ tenantsStore.tenants.length }} total tenants</p>
      </div>
      <button
        @click="openCreate"
        class="flex items-center gap-1.5 rounded-xl bg-japandi-primary px-4 py-2 text-sm font-medium text-white transition-all active:scale-95"
      >
        <PhPlus :size="16" weight="bold" /> Add Tenant
      </button>
    </div>

    <!-- Search -->
    <div class="relative mb-5">
      <PhMagnifyingGlass :size="18" weight="light" class="absolute left-4 top-1/2 -translate-y-1/2 text-japandi-muted" />
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search by name, phone, email, or unit..."
        class="w-full rounded-xl border border-japandi-surface bg-white py-3 pl-11 pr-4 text-sm text-japandi-text outline-none focus:border-japandi-primary"
      />
    </div>

    <!-- Loading -->
    <SkeletonLoader v-if="tenantsStore.loading" variant="table" :rows="5" :cols="8" />

    <!-- Empty -->
    <EmptyState
      v-else-if="tenantsStore.tenants.length === 0"
      title="No tenants yet"
      description="Add your first tenant to get started."
    >
      <template #icon>
        <PhUsers :size="32" weight="thin" class="text-japandi-primary" />
      </template>
    </EmptyState>

    <div v-else-if="filteredTenants.length === 0" class="py-12 text-center text-sm text-japandi-muted">
      No tenants match your search.
    </div>

    <!-- Table -->
    <div v-else class="animate-fade-in overflow-x-auto rounded-2xl bg-white shadow-sm">
      <table class="w-full min-w-[860px] text-left text-sm">
        <thead>
          <tr class="border-b border-japandi-surface text-xs font-semibold uppercase tracking-wide text-japandi-muted">
            <th class="px-4 py-3">Full Name</th>
            <th class="px-4 py-3">Unit / Room</th>
            <th class="px-4 py-3">Status</th>
            <th class="px-4 py-3">Phone</th>
            <th class="px-4 py-3">Email</th>
            <th class="px-4 py-3">Move-in Date</th>
            <th class="px-4 py-3 text-right">Rent</th>
            <th class="px-4 py-3 text-center">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-japandi-surface/50">
          <tr
            v-for="tenant in filteredTenants"
            :key="tenant.id"
            class="transition-colors hover:bg-japandi-bg/50"
          >
            <td class="px-4 py-3 font-medium text-japandi-text">{{ tenant.name }}</td>
            <td class="px-4 py-3 text-japandi-muted">{{ tenant.units?.name || '—' }}</td>
            <td class="px-4 py-3">
              <span
                v-if="tenant.units?.status"
                class="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize"
                :class="statusStyle[tenant.units.status] || statusStyle.vacant"
              >
                {{ tenant.units.status }}
              </span>
              <span v-else class="text-xs text-japandi-muted">Unassigned</span>
            </td>
            <td class="px-4 py-3 text-japandi-muted">{{ tenant.phone || '—' }}</td>
            <td class="px-4 py-3 text-japandi-muted">{{ tenant.email || '—' }}</td>
            <td class="px-4 py-3 text-japandi-muted">{{ formatDate(tenant.move_in_date) }}</td>
            <td class="px-4 py-3 text-right font-medium text-japandi-text">
              {{ tenant.units?.base_rent ? `₱${tenant.units.base_rent.toLocaleString()}` : '—' }}
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center justify-center gap-1">
                <button
                  v-if="tenant.unit_id"
                  @click="router.push(`/unit/${tenant.unit_id}`)"
                  class="rounded-lg p-1.5 text-japandi-muted transition-colors hover:bg-japandi-surface hover:text-japandi-primary"
                  title="View Unit"
                >
                  <PhEye :size="16" weight="light" />
                </button>
                <button
                  @click="openEdit(tenant)"
                  class="rounded-lg p-1.5 text-japandi-muted transition-colors hover:bg-japandi-surface hover:text-japandi-accent"
                  title="Edit"
                >
                  <PhPencilSimple :size="16" weight="light" />
                </button>
                <button
                  v-if="confirmDeleteId !== tenant.id"
                  @click="confirmDeleteId = tenant.id"
                  class="rounded-lg p-1.5 text-japandi-muted transition-colors hover:bg-japandi-danger-tint hover:text-japandi-danger"
                  title="Delete"
                >
                  <PhTrash :size="16" weight="light" />
                </button>
                <button
                  v-else
                  @click="handleDelete(tenant.id)"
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

    <!-- Create / Edit Modal -->
    <Teleport to="body">
      <div
        v-if="showModal"
        class="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
        @click.self="closeModal"
      >
        <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
          <!-- Modal Header -->
          <div class="mb-5 flex items-center justify-between">
            <h2 class="text-lg font-bold text-japandi-text">
              {{ editingTenant ? 'Edit Tenant' : 'Add Tenant' }}
            </h2>
            <button @click="closeModal" class="rounded-lg p-1.5 text-japandi-muted transition-colors hover:text-japandi-text">
              <PhX :size="20" weight="light" />
            </button>
          </div>

          <!-- Form -->
          <div class="space-y-4">
            <AppInput v-model="form.name" label="Full Name" placeholder="Juan Dela Cruz" :required="true" :maxlength="100" />

            <div class="grid grid-cols-2 gap-3">
              <AppInput v-model="form.phone" label="Phone" type="tel" placeholder="09171234567" />
              <AppInput v-model="form.email" label="Email" type="email" placeholder="juan@email.com" :maxlength="254" />
            </div>

            <!-- Property Assignment -->
            <div>
              <label class="mb-1 block text-sm font-semibold text-japandi-text">Assign to Unit</label>
              <select
                v-model="form.unit_id"
                class="w-full rounded-xl border border-japandi-surface bg-white px-4 py-3 text-sm text-japandi-text outline-none focus:border-japandi-primary"
              >
                <option value="">— No unit assigned —</option>
                <option v-for="u in availableUnits" :key="u.id" :value="u.id">
                  {{ u.name }} — ₱{{ u.base_rent?.toLocaleString() }}/mo
                </option>
              </select>
              <p v-if="availableUnits.length === 0" class="mt-1 text-xs text-japandi-muted">
                No vacant units available. Create a unit first or vacate an existing one.
              </p>
            </div>

            <AppInput v-model="form.move_in_date" label="Move-in Date" type="date" />
          </div>

          <!-- Actions -->
          <div class="mt-6 flex gap-3">
            <AppButton variant="secondary" @click="closeModal" :full="true">Cancel</AppButton>
            <AppButton @click="handleSave" :disabled="!form.name || saving" :full="true">
              {{ saving ? 'Saving...' : editingTenant ? 'Update' : 'Add Tenant' }}
            </AppButton>
          </div>
        </div>
      </div>
    </Teleport>
  </PageLayout>
</template>
