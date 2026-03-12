import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'

export const useProfileStore = defineStore('profile', () => {
  const profile = ref(null)
  const loading = ref(false)

  async function fetchProfile() {
    if (!isSupabaseConfigured) return
    loading.value = true
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { loading.value = false; return }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle()

    if (error) throw error

    // Auto-create profile if trigger didn't fire (existing users)
    if (!data) {
      const { data: created, error: insertErr } = await supabase
        .from('profiles')
        .insert({
          id: user.id,
          full_name: user.user_metadata?.full_name || user.user_metadata?.name || '',
        })
        .select()
        .single()
      if (insertErr) throw insertErr
      profile.value = created
    } else {
      profile.value = data
    }

    loading.value = false
  }

  async function updateProfile(updates) {
    if (!isSupabaseConfigured || !profile.value) return
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', profile.value.id)
      .select()
      .single()

    if (error) throw error
    profile.value = data
    return data
  }

  return { profile, loading, fetchProfile, updateProfile }
})
