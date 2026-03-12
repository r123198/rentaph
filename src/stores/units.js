import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'

export const useUnitsStore = defineStore('units', () => {
  const units = ref([])
  const loading = ref(false)
  let realtimeChannel = null

  async function fetchUnits() {
    if (!isSupabaseConfigured) return
    loading.value = true
    const { data, error } = await supabase
      .from('units')
      .select('*, properties(id, name, type), tenants(*), readings(id, curr_electric, curr_water, created_at)')
      .order('created_at', { ascending: true })

    if (error) throw error
    units.value = data
    loading.value = false
  }

  function subscribeRealtime() {
    if (!isSupabaseConfigured || realtimeChannel) return
    realtimeChannel = supabase
      .channel('units-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'units' }, () => {
        fetchUnits()
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tenants' }, () => {
        fetchUnits()
      })
      .subscribe()
  }

  function unsubscribeRealtime() {
    if (realtimeChannel) {
      supabase.removeChannel(realtimeChannel)
      realtimeChannel = null
    }
  }

  async function createUnit(unit) {
    if (!isSupabaseConfigured) return
    const { data, error } = await supabase
      .from('units')
      .insert(unit)
      .select()
      .single()

    if (error) throw error
    units.value.push(data)
    return data
  }

  async function updateUnit(id, updates) {
    if (!isSupabaseConfigured) return
    const { data, error } = await supabase
      .from('units')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    const index = units.value.findIndex((u) => u.id === id)
    if (index !== -1) units.value[index] = data
    return data
  }

  async function deleteUnit(id) {
    if (!isSupabaseConfigured) return
    const { error } = await supabase.from('units').delete().eq('id', id)
    if (error) throw error
    units.value = units.value.filter((u) => u.id !== id)
  }

  return { units, loading, fetchUnits, createUnit, updateUnit, deleteUnit, subscribeRealtime, unsubscribeRealtime }
})
