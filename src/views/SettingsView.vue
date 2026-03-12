<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useProfileStore } from '@/stores/profile'
import PageLayout from '@/components/ui/PageLayout.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppButton from '@/components/ui/AppButton.vue'

const router = useRouter()
const auth = useAuthStore()
const profileStore = useProfileStore()

const fullName = ref('')
const phone = ref('')
const gcashNumber = ref('')
const saving = ref(false)
const saved = ref(false)

onMounted(async () => {
  await profileStore.fetchProfile()
  if (profileStore.profile) {
    fullName.value = profileStore.profile.full_name || ''
    phone.value = profileStore.profile.phone || ''
    gcashNumber.value = profileStore.profile.gcash_number || ''
  }
})

async function saveProfile() {
  saving.value = true
  saved.value = false
  try {
    await profileStore.updateProfile({
      full_name: fullName.value,
      phone: phone.value,
      gcash_number: gcashNumber.value,
    })
    saved.value = true
    setTimeout(() => { saved.value = false }, 2000)
  } catch (e) {
    console.error(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <PageLayout>
    <PageHeader title="Settings" backTo="/" />

    <!-- Desktop: 2-column layout -->
    <div class="lg:grid lg:grid-cols-2 lg:gap-8">

      <!-- Left: Account & Profile -->
      <div>
        <!-- Account -->
        <div class="mb-6 rounded-2xl bg-japandi-surface p-5">
          <p class="mb-1 text-base text-japandi-muted">Signed in as</p>
          <p class="font-medium text-japandi-text">{{ auth.user?.email }}</p>
        </div>

        <!-- Profile Form -->
        <h2 class="mb-3 text-base font-semibold text-japandi-text">Profile</h2>
        <div class="space-y-4">
          <AppInput v-model="fullName" label="Full Name" placeholder="Juan Dela Cruz" :maxlength="100" />
          <AppInput v-model="phone" label="Phone Number" type="tel" placeholder="09171234567" />
          <AppInput v-model="gcashNumber" label="GCash Number" type="tel" placeholder="09171234567" />

          <AppButton @click="saveProfile" :disabled="saving">
            {{ saving ? 'Saving...' : saved ? 'Saved!' : 'Save Profile' }}
          </AppButton>
        </div>
      </div>

      <!-- Right: Actions & Info -->
      <div>
        <h2 class="mb-3 mt-8 text-base font-semibold text-japandi-text lg:mt-0">Account</h2>

        <!-- Sign out - visible on mobile (desktop has it in sidebar) -->
        <div class="md:hidden">
          <AppButton variant="outline" @click="auth.signOut().then(() => router.push('/login'))">
            Sign Out
          </AppButton>
        </div>

        <!-- App info -->
        <div class="mt-6 rounded-2xl bg-japandi-surface p-5">
          <p class="text-sm font-medium text-japandi-text">RentPH</p>
          <p class="text-sm text-japandi-muted">Version 1.0.0 — MVP</p>
          <p class="mt-2 text-sm text-japandi-muted">Your digital blue book for property management.</p>
        </div>
      </div>
    </div>
  </PageLayout>
</template>
