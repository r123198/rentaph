import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'

export const usePropertiesStore = defineStore('properties', () => {
  const properties = ref([])
  const loading = ref(false)
  let realtimeChannel = null

  async function fetchProperties() {
    if (!isSupabaseConfigured) return
    loading.value = true
    const { data, error } = await supabase
      .from('properties')
      .select('*, units(id, name, status, base_rent, tenants(id, name))')
      .order('created_at', { ascending: true })

    if (error) throw error
    properties.value = data
    loading.value = false
  }

  function subscribeRealtime() {
    if (!isSupabaseConfigured || realtimeChannel) return
    realtimeChannel = supabase
      .channel('properties-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'properties' }, () => fetchProperties())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'units' }, () => fetchProperties())
      .subscribe()
  }

  function unsubscribeRealtime() {
    if (realtimeChannel) {
      supabase.removeChannel(realtimeChannel)
      realtimeChannel = null
    }
  }

  async function createProperty(property) {
    if (!isSupabaseConfigured) return
    const { data, error } = await supabase
      .from('properties')
      .insert(property)
      .select('*, units(id, name, status, base_rent, tenants(id, name))')
      .single()

    if (error) throw error
    properties.value.push(data)
    return data
  }

  async function updateProperty(id, updates) {
    if (!isSupabaseConfigured) return
    const { data, error } = await supabase
      .from('properties')
      .update(updates)
      .eq('id', id)
      .select('*, units(id, name, status, base_rent, tenants(id, name))')
      .single()

    if (error) throw error
    const index = properties.value.findIndex((p) => p.id === id)
    if (index !== -1) properties.value[index] = data
    return data
  }

  async function deleteProperty(id) {
    if (!isSupabaseConfigured) return
    const { error } = await supabase.from('properties').delete().eq('id', id)
    if (error) throw error
    properties.value = properties.value.filter((p) => p.id !== id)
  }

  return { properties, loading, fetchProperties, createProperty, updateProperty, deleteProperty, subscribeRealtime, unsubscribeRealtime }
})
