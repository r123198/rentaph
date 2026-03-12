<script setup>
import { onMounted, onUnmounted, computed, ref } from 'vue'
import { useMaintenanceStore } from '@/stores/maintenance'
import { useUnitsStore } from '@/stores/units'
import { useContactsStore } from '@/stores/contacts'
import { PhPlus, PhWrench, PhCheckCircle, PhTrash, PhX, PhPencilSimple, PhPhone, PhAddressBook } from '@phosphor-icons/vue'
import PageLayout from '@/components/ui/PageLayout.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppButton from '@/components/ui/AppButton.vue'
import SkeletonLoader from '@/components/ui/SkeletonLoader.vue'

const maintenanceStore = useMaintenanceStore()
const unitsStore = useUnitsStore()
const contactsStore = useContactsStore()

// Tab: requests vs directory
const activeTab = ref('requests')

// Request state
const showModal = ref(false)
const activeFilter = ref('all')
const formLoading = ref(false)
const confirmDeleteId = ref(null)

const formTitle = ref('')
const formDesc = ref('')
const formUnitId = ref('')
const formPriority = ref('normal')
const formReportedBy = ref('')

// Contact state
const showContactModal = ref(false)
const editingContact = ref(null)
const contactForm = ref({ name: '', phone: '', specialty: '', notes: '' })
const contactSaving = ref(false)
const confirmDeleteContactId = ref(null)
const contactSearch = ref('')

const filters = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Done' },
]

const filteredRequests = computed(() => {
  if (activeFilter.value === 'all') return maintenanceStore.requests
  return maintenanceStore.requests.filter((r) => r.status === activeFilter.value)
})

const filterCounts = computed(() => ({
  all: maintenanceStore.requests.length,
  pending: maintenanceStore.requests.filter((r) => r.status === 'pending').length,
  in_progress: maintenanceStore.requests.filter((r) => r.status === 'in_progress').length,
  completed: maintenanceStore.requests.filter((r) => r.status === 'completed').length,
}))

const filteredContacts = computed(() => {
  if (!contactSearch.value) return contactsStore.contacts
  const q = contactSearch.value.toLowerCase()
  return contactsStore.contacts.filter((c) =>
    c.name.toLowerCase().includes(q) ||
    c.specialty?.toLowerCase().includes(q) ||
    c.phone?.includes(q)
  )
})

const statusConfig = {
  pending: { label: 'Pending', class: 'bg-japandi-danger-badge text-japandi-danger' },
  in_progress: { label: 'In Progress', class: 'bg-japandi-accent-badge text-japandi-accent' },
  completed: { label: 'Completed', class: 'bg-japandi-primary-badge text-japandi-primary' },
}

const priorityConfig = {
  low: { label: 'Low', class: 'bg-japandi-surface text-japandi-muted' },
  normal: { label: 'Normal', class: 'bg-japandi-accent-badge text-japandi-accent' },
  urgent: { label: 'Urgent', class: 'bg-japandi-danger-badge text-japandi-danger' },
}

onMounted(() => {
  maintenanceStore.fetchAll()
  maintenanceStore.subscribeRealtime()
  contactsStore.fetchContacts()
  if (unitsStore.units.length === 0) unitsStore.fetchUnits()
})

onUnmounted(() => {
  maintenanceStore.unsubscribeRealtime()
})

// --- Request handlers ---
function openCreate() {
  resetForm()
  showModal.value = true
}

async function handleSubmit() {
  if (!formTitle.value || !formUnitId.value) return
  formLoading.value = true
  try {
    await maintenanceStore.create({
      unit_id: formUnitId.value,
      title: formTitle.value,
      description: formDesc.value || null,
      priority: formPriority.value,
      reported_by: formReportedBy.value || null,
    })
    showModal.value = false
    resetForm()
  } catch (e) {
    console.error(e)
  } finally {
    formLoading.value = false
  }
}

function resetForm() {
  formTitle.value = ''
  formDesc.value = ''
  formUnitId.value = ''
  formPriority.value = 'normal'
  formReportedBy.value = ''
}

async function cycleStatus(req) {
  const next = { pending: 'in_progress', in_progress: 'completed', completed: 'pending' }
  await maintenanceStore.updateStatus(req.id, next[req.status])
}

async function handleDelete(id) {
  await maintenanceStore.remove(id)
  confirmDeleteId.value = null
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })
}

// --- Contact handlers ---
function openCreateContact() {
  editingContact.value = null
  contactForm.value = { name: '', phone: '', specialty: '', notes: '' }
  showContactModal.value = true
}

function openEditContact(contact) {
  editingContact.value = contact
  contactForm.value = {
    name: contact.name,
    phone: contact.phone || '',
    specialty: contact.specialty || '',
    notes: contact.notes || '',
  }
  showContactModal.value = true
}

async function handleSaveContact() {
  contactSaving.value = true
  try {
    const payload = {
      name: contactForm.value.name,
      phone: contactForm.value.phone || null,
      specialty: contactForm.value.specialty || null,
      notes: contactForm.value.notes || null,
    }
    if (editingContact.value) {
      await contactsStore.updateContact(editingContact.value.id, payload)
    } else {
      await contactsStore.createContact(payload)
    }
    showContactModal.value = false
  } catch (e) {
    console.error(e)
  } finally {
    contactSaving.value = false
  }
}

async function handleDeleteContact(id) {
  await contactsStore.deleteContact(id)
  confirmDeleteContactId.value = null
}
</script>

<template>
  <PageLayout>
    <!-- Header -->
    <div class="mb-4 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-japandi-text lg:text-3xl">Maintenance</h1>
        <p class="mt-1 text-sm text-japandi-muted">{{ maintenanceStore.requests.length }} requests &middot; {{ contactsStore.contacts.length }} contacts</p>
      </div>
      <button
        v-if="activeTab === 'requests'"
        @click="openCreate"
        class="flex items-center gap-1.5 rounded-xl bg-japandi-primary px-4 py-2 text-sm font-medium text-white transition-all active:scale-95"
      >
        <PhPlus :size="16" weight="bold" /> Report
      </button>
      <button
        v-else
        @click="openCreateContact"
        class="flex items-center gap-1.5 rounded-xl bg-japandi-primary px-4 py-2 text-sm font-medium text-white transition-all active:scale-95"
      >
        <PhPlus :size="16" weight="bold" /> Add Contact
      </button>
    </div>

    <!-- Tabs: Requests / Directory -->
    <div class="mb-5 flex gap-1 rounded-xl bg-japandi-surface p-1">
      <button
        @click="activeTab = 'requests'"
        class="flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-colors"
        :class="activeTab === 'requests' ? 'bg-white text-japandi-text shadow-sm' : 'text-japandi-muted'"
      >
        <PhWrench :size="16" weight="light" /> Requests
      </button>
      <button
        @click="activeTab = 'directory'"
        class="flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold transition-colors"
        :class="activeTab === 'directory' ? 'bg-white text-japandi-text shadow-sm' : 'text-japandi-muted'"
      >
        <PhAddressBook :size="16" weight="light" /> Service Directory
      </button>
    </div>

    <!-- ==================== REQUESTS TAB ==================== -->
    <template v-if="activeTab === 'requests'">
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
      <SkeletonLoader v-if="maintenanceStore.loading" variant="table" :rows="4" :cols="7" />

      <!-- Empty -->
      <div v-else-if="filteredRequests.length === 0" class="flex flex-col items-center py-16 text-center">
        <div class="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-japandi-surface">
          <PhCheckCircle :size="32" weight="thin" class="text-japandi-primary" />
        </div>
        <h3 class="mb-1 text-base font-semibold text-japandi-text">All clear!</h3>
        <p class="text-base text-japandi-muted">No maintenance requests to show.</p>
      </div>

      <!-- Requests Table -->
      <div v-else class="animate-fade-in overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table class="w-full min-w-[820px] text-left text-sm">
          <thead>
            <tr class="border-b border-japandi-surface text-xs font-semibold uppercase tracking-wide text-japandi-muted">
              <th class="px-4 py-3">Issue</th>
              <th class="px-4 py-3">Unit</th>
              <th class="px-4 py-3">Priority</th>
              <th class="px-4 py-3">Status</th>
              <th class="px-4 py-3">Reported By</th>
              <th class="px-4 py-3">Date</th>
              <th class="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-japandi-surface/50">
            <tr
              v-for="req in filteredRequests"
              :key="req.id"
              class="transition-colors hover:bg-japandi-bg/50"
            >
              <td class="max-w-[240px] px-4 py-3">
                <p class="font-medium text-japandi-text">{{ req.title }}</p>
                <p v-if="req.description" class="mt-0.5 truncate text-xs text-japandi-muted">{{ req.description }}</p>
              </td>
              <td class="px-4 py-3 text-japandi-muted">{{ req.units?.name || '—' }}</td>
              <td class="px-4 py-3">
                <span
                  class="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize"
                  :class="priorityConfig[req.priority]?.class"
                >
                  {{ priorityConfig[req.priority]?.label || req.priority }}
                </span>
              </td>
              <td class="px-4 py-3">
                <span
                  class="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  :class="statusConfig[req.status]?.class"
                >
                  {{ statusConfig[req.status]?.label || req.status }}
                </span>
              </td>
              <td class="px-4 py-3 text-japandi-muted">{{ req.reported_by || '—' }}</td>
              <td class="px-4 py-3 text-japandi-muted">{{ formatDate(req.created_at) }}</td>
              <td class="px-4 py-3">
                <div class="flex items-center justify-center gap-1">
                  <button
                    @click="cycleStatus(req)"
                    class="rounded-lg bg-japandi-surface px-2.5 py-1.5 text-xs font-medium text-japandi-primary transition-colors hover:bg-japandi-primary hover:text-white"
                  >
                    {{ req.status === 'pending' ? 'Start' : req.status === 'in_progress' ? 'Complete' : 'Reopen' }}
                  </button>
                  <button
                    v-if="confirmDeleteId !== req.id"
                    @click="confirmDeleteId = req.id"
                    class="rounded-lg p-1.5 text-japandi-muted transition-colors hover:bg-japandi-danger-tint hover:text-japandi-danger"
                    title="Delete"
                  >
                    <PhTrash :size="16" weight="light" />
                  </button>
                  <button
                    v-else
                    @click="handleDelete(req.id)"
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

    <!-- ==================== DIRECTORY TAB ==================== -->
    <template v-if="activeTab === 'directory'">
      <!-- Search -->
      <div class="relative mb-5">
        <PhAddressBook :size="18" weight="light" class="absolute left-4 top-1/2 -translate-y-1/2 text-japandi-muted" />
        <input
          v-model="contactSearch"
          type="text"
          placeholder="Search by name, specialty, or phone..."
          class="w-full rounded-xl border border-japandi-surface bg-white py-3 pl-11 pr-4 text-sm text-japandi-text outline-none focus:border-japandi-primary"
        />
      </div>

      <!-- Loading -->
      <SkeletonLoader v-if="contactsStore.loading" variant="table" :rows="4" :cols="5" />

      <!-- Empty -->
      <div v-else-if="contactsStore.contacts.length === 0" class="flex flex-col items-center py-16 text-center">
        <div class="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-japandi-surface">
          <PhAddressBook :size="32" weight="thin" class="text-japandi-primary" />
        </div>
        <h3 class="mb-1 text-base font-semibold text-japandi-text">No contacts yet</h3>
        <p class="mb-4 text-base text-japandi-muted">Add plumbers, electricians, and other service providers.</p>
        <AppButton @click="openCreateContact">Add First Contact</AppButton>
      </div>

      <div v-else-if="filteredContacts.length === 0" class="py-12 text-center text-sm text-japandi-muted">
        No contacts match your search.
      </div>

      <!-- Contacts Table -->
      <div v-else class="animate-fade-in overflow-x-auto rounded-2xl bg-white shadow-sm">
        <table class="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr class="border-b border-japandi-surface text-xs font-semibold uppercase tracking-wide text-japandi-muted">
              <th class="px-4 py-3">Name / Business</th>
              <th class="px-4 py-3">Specialty</th>
              <th class="px-4 py-3">Phone</th>
              <th class="px-4 py-3">Notes</th>
              <th class="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-japandi-surface/50">
            <tr
              v-for="contact in filteredContacts"
              :key="contact.id"
              class="transition-colors hover:bg-japandi-bg/50"
            >
              <td class="px-4 py-3 font-medium text-japandi-text">{{ contact.name }}</td>
              <td class="px-4 py-3 text-japandi-muted">{{ contact.specialty || '—' }}</td>
              <td class="px-4 py-3">
                <a
                  v-if="contact.phone"
                  :href="`tel:${contact.phone}`"
                  class="inline-flex items-center gap-1 text-japandi-primary hover:underline"
                  @click.stop
                >
                  <PhPhone :size="14" weight="light" />
                  {{ contact.phone }}
                </a>
                <span v-else class="text-japandi-muted">—</span>
              </td>
              <td class="max-w-[200px] px-4 py-3 text-japandi-muted">
                <p v-if="contact.notes" class="truncate">{{ contact.notes }}</p>
                <span v-else>—</span>
              </td>
              <td class="px-4 py-3">
                <div class="flex items-center justify-center gap-1">
                  <button
                    @click="openEditContact(contact)"
                    class="rounded-lg p-1.5 text-japandi-muted transition-colors hover:bg-japandi-surface hover:text-japandi-accent"
                    title="Edit"
                  >
                    <PhPencilSimple :size="16" weight="light" />
                  </button>
                  <button
                    v-if="confirmDeleteContactId !== contact.id"
                    @click="confirmDeleteContactId = contact.id"
                    class="rounded-lg p-1.5 text-japandi-muted transition-colors hover:bg-japandi-danger-tint hover:text-japandi-danger"
                    title="Delete"
                  >
                    <PhTrash :size="16" weight="light" />
                  </button>
                  <button
                    v-else
                    @click="handleDeleteContact(contact.id)"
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

    <!-- Create Request Modal -->
    <Teleport to="body">
      <div
        v-if="showModal"
        class="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
        @click.self="showModal = false"
      >
        <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
          <div class="mb-5 flex items-center justify-between">
            <h2 class="text-lg font-bold text-japandi-text">New Maintenance Request</h2>
            <button @click="showModal = false" class="rounded-lg p-1.5 text-japandi-muted transition-colors hover:text-japandi-text">
              <PhX :size="20" weight="light" />
            </button>
          </div>

          <div class="space-y-4">
            <AppInput v-model="formTitle" label="Issue Title" placeholder="e.g. Leaking faucet" :required="true" :maxlength="100" />

            <div>
              <label class="mb-1 block text-sm font-semibold text-japandi-text">Unit</label>
              <select
                v-model="formUnitId"
                class="w-full rounded-xl border border-japandi-surface bg-white px-4 py-3 text-sm text-japandi-text outline-none focus:border-japandi-primary"
              >
                <option value="" disabled>Select unit</option>
                <option v-for="u in unitsStore.units" :key="u.id" :value="u.id">{{ u.name }}</option>
              </select>
            </div>

            <div>
              <label class="mb-1 block text-sm font-semibold text-japandi-text">Priority</label>
              <div class="flex gap-2">
                <button
                  v-for="p in ['low', 'normal', 'urgent']"
                  :key="p"
                  @click="formPriority = p"
                  class="flex-1 rounded-xl py-2.5 text-sm font-medium transition-colors"
                  :class="formPriority === p ? 'bg-japandi-primary text-white' : 'bg-japandi-surface text-japandi-muted'"
                >
                  {{ p.charAt(0).toUpperCase() + p.slice(1) }}
                </button>
              </div>
            </div>

            <AppInput v-model="formDesc" label="Description" placeholder="Details about the issue..." :maxlength="500" />
            <AppInput v-model="formReportedBy" label="Reported By" placeholder="Tenant name" :maxlength="100" />
          </div>

          <div class="mt-6 flex gap-3">
            <AppButton variant="secondary" @click="showModal = false" :full="true">Cancel</AppButton>
            <AppButton @click="handleSubmit" :disabled="!formTitle || !formUnitId || formLoading" :full="true">
              {{ formLoading ? 'Saving...' : 'Submit Request' }}
            </AppButton>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Create / Edit Contact Modal -->
    <Teleport to="body">
      <div
        v-if="showContactModal"
        class="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
        @click.self="showContactModal = false"
      >
        <div class="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
          <div class="mb-5 flex items-center justify-between">
            <h2 class="text-lg font-bold text-japandi-text">
              {{ editingContact ? 'Edit Contact' : 'Add Contact' }}
            </h2>
            <button @click="showContactModal = false" class="rounded-lg p-1.5 text-japandi-muted transition-colors hover:text-japandi-text">
              <PhX :size="20" weight="light" />
            </button>
          </div>

          <div class="space-y-4">
            <AppInput v-model="contactForm.name" label="Name / Business" placeholder="e.g. Juan's Plumbing" :required="true" :maxlength="100" />
            <AppInput v-model="contactForm.phone" label="Phone Number" type="tel" placeholder="09171234567" />
            <AppInput v-model="contactForm.specialty" label="Specialty" placeholder="e.g. Plumbing, Electrical, Carpentry" :maxlength="50" />
            <AppInput v-model="contactForm.notes" label="Notes" placeholder="Any additional info..." :maxlength="300" />
          </div>

          <div class="mt-6 flex gap-3">
            <AppButton variant="secondary" @click="showContactModal = false" :full="true">Cancel</AppButton>
            <AppButton @click="handleSaveContact" :disabled="!contactForm.name || contactSaving" :full="true">
              {{ contactSaving ? 'Saving...' : editingContact ? 'Update' : 'Add Contact' }}
            </AppButton>
          </div>
        </div>
      </div>
    </Teleport>
  </PageLayout>
</template>
