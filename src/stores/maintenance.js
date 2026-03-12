import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'

export const useMaintenanceStore = defineStore('maintenance', () => {
  const requests = ref([])
  const loading = ref(false)
  let realtimeChannel = null

  async function fetchAll() {
    if (!isSupabaseConfigured) return
    loading.value = true
    const { data, error } = await supabase
      .from('maintenance_requests')
      .select('*, units(id, name)')
      .order('created_at', { ascending: false })

    if (error) throw error
    requests.value = data
    loading.value = false
  }

  async function fetchByUnit(unitId) {
    if (!isSupabaseConfigured) return
    loading.value = true
    const { data, error } = await supabase
      .from('maintenance_requests')
      .select('*, units(id, name)')
      .eq('unit_id', unitId)
      .order('created_at', { ascending: false })

    if (error) throw error
    requests.value = data
    loading.value = false
  }

  async function create(request) {
    if (!isSupabaseConfigured) return
    const { data, error } = await supabase
      .from('maintenance_requests')
      .insert(request)
      .select('*, units(id, name)')
      .single()

    if (error) throw error
    requests.value.unshift(data)
    return data
  }

  async function updateStatus(id, status) {
    if (!isSupabaseConfigured) return
    const updates = { status }
    if (status === 'completed') updates.completed_at = new Date().toISOString()
    const { data, error } = await supabase
      .from('maintenance_requests')
      .update(updates)
      .eq('id', id)
      .select('*, units(id, name)')
      .single()

    if (error) throw error
    const index = requests.value.findIndex((r) => r.id === id)
    if (index !== -1) requests.value[index] = data
    return data
  }

  async function remove(id) {
    if (!isSupabaseConfigured) return
    const { error } = await supabase.from('maintenance_requests').delete().eq('id', id)
    if (error) throw error
    requests.value = requests.value.filter((r) => r.id !== id)
  }

  function subscribeRealtime() {
    if (!isSupabaseConfigured || realtimeChannel) return
    realtimeChannel = supabase
      .channel('maintenance-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'maintenance_requests' }, () => {
        fetchAll()
      })
      .subscribe()
  }

  function unsubscribeRealtime() {
    if (realtimeChannel) {
      supabase.removeChannel(realtimeChannel)
      realtimeChannel = null
    }
  }

  return { requests, loading, fetchAll, fetchByUnit, create, updateStatus, remove, subscribeRealtime, unsubscribeRealtime }
})
