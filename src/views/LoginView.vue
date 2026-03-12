<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { isSupabaseConfigured } from '@/lib/supabase'
import { PhHouse } from '@phosphor-icons/vue'
import AppInput from '@/components/ui/AppInput.vue'
import AppButton from '@/components/ui/AppButton.vue'

const auth = useAuthStore()
const router = useRouter()

const email = ref('')
const password = ref('')
const isSignUp = ref(false)
const error = ref('')
const loading = ref(false)

async function handleSubmit() {
  if (!isSupabaseConfigured) {
    error.value = 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
    return
  }

  error.value = ''
  loading.value = true
  try {
    if (isSignUp.value) {
      await auth.signUpWithEmail(email.value, password.value)
    } else {
      await auth.signInWithEmail(email.value, password.value)
    }
    router.push('/')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

async function handleGoogleLogin() {
  if (!isSupabaseConfigured) {
    error.value = 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
    return
  }

  try {
    await auth.signInWithGoogle()
  } catch (e) {
    error.value = e.message
  }
}
</script>

<template>
  <div class="flex min-h-dvh items-center justify-center px-6">
    <div class="w-full max-w-sm">
      <!-- Logo -->
      <div class="mb-10 text-center">
        <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-japandi-primary">
          <PhHouse :size="32" weight="light" class="text-japandi-bg" />
        </div>
        <h1 class="text-2xl font-bold text-japandi-text">RentPH</h1>
        <p class="mt-1 text-base text-japandi-muted">Your digital blue book</p>
      </div>

      <!-- Config Warning -->
      <div v-if="!isSupabaseConfigured" class="mb-4 rounded-xl bg-japandi-accent-badge p-4 text-sm text-japandi-text">
        Supabase not configured. Create a <code class="font-mono">.env</code> file with your <code class="font-mono">VITE_SUPABASE_URL</code> and <code class="font-mono">VITE_SUPABASE_ANON_KEY</code>.
      </div>

      <!-- Form -->
      <form @submit.prevent="handleSubmit" class="space-y-4">
        <AppInput v-model="email" label="Email" type="email" placeholder="you@email.com" :required="true" :maxlength="254" />
        <AppInput v-model="password" label="Password" type="password" placeholder="••••••••" :required="true" :minlength="6" :maxlength="128" />

        <p v-if="error" class="text-sm text-japandi-danger">{{ error }}</p>

        <AppButton type="submit" :disabled="loading">
          {{ isSignUp ? 'Create Account' : 'Sign In' }}
        </AppButton>
      </form>

      <!-- Google -->
      <AppButton variant="outline" class="mt-3" @click="handleGoogleLogin">
        Continue with Google
      </AppButton>

      <!-- Toggle -->
      <p class="mt-6 text-center text-base text-japandi-muted">
        {{ isSignUp ? 'Already have an account?' : "Don't have an account?" }}
        <button @click="isSignUp = !isSignUp" class="ml-1 font-medium text-japandi-primary">
          {{ isSignUp ? 'Sign In' : 'Sign Up' }}
        </button>
      </p>
    </div>
  </div>
</template>
