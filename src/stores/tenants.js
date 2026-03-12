import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'

export const useTenantsStore = defineStore('tenants', () => {
  const tenants = ref([])
  const loading = ref(false)

  async function fetchTenants(unitId) {
    if (!isSupabaseConfigured) return
    loading.value = true
    const { data, error } = await supabase
      .from('tenants')
      .select('*')
      .eq('unit_id', unitId)
      .order('created_at', { ascending: false })

    if (error) throw error
    tenants.value = data
    loading.value = false
  }

  async function fetchAllTenants() {
    if (!isSupabaseConfigured) return
    loading.value = true
    const { data, error } = await supabase
      .from('tenants')
      .select('*, units(id, name, status, base_rent)')
      .order('created_at', { ascending: false })

    if (error) throw error
    tenants.value = data
    loading.value = false
  }

  async function createTenant(tenant) {
    if (!isSupabaseConfigured) return
    const { data, error } = await supabase
      .from('tenants')
      .insert(tenant)
      .select('*, units(id, name, status, base_rent)')
      .single()

    if (error) throw error
    tenants.value.unshift(data)
    return data
  }

  async function updateTenant(id, updates) {
    if (!isSupabaseConfigured) return
    const { data, error } = await supabase
      .from('tenants')
      .update(updates)
      .eq('id', id)
      .select('*, units(id, name, status, base_rent)')
      .single()

    if (error) throw error
    const index = tenants.value.findIndex((t) => t.id === id)
    if (index !== -1) tenants.value[index] = data
    return data
  }

  async function deleteTenant(id) {
    if (!isSupabaseConfigured) return
    const { error } = await supabase.from('tenants').delete().eq('id', id)
    if (error) throw error
    tenants.value = tenants.value.filter((t) => t.id !== id)
  }

  return { tenants, loading, fetchTenants, fetchAllTenants, createTenant, updateTenant, deleteTenant }
})
