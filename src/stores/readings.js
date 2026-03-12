import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'

export const useReadingsStore = defineStore('readings', () => {
  const readings = ref([])
  const loading = ref(false)
  let realtimeChannel = null

  async function fetchReadings(unitId) {
    if (!isSupabaseConfigured) return
    loading.value = true
    const { data, error } = await supabase
      .from('readings')
      .select('*')
      .eq('unit_id', unitId)
      .order('created_at', { ascending: false })

    if (error) throw error
    readings.value = data
    loading.value = false
  }

  function subscribeRealtime(unitId) {
    if (!isSupabaseConfigured || realtimeChannel) return
    realtimeChannel = supabase
      .channel(`readings-${unitId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'readings',
        filter: `unit_id=eq.${unitId}`,
      }, () => {
        fetchReadings(unitId)
      })
      .subscribe()
  }

  function unsubscribeRealtime() {
    if (realtimeChannel) {
      supabase.removeChannel(realtimeChannel)
      realtimeChannel = null
    }
  }

  async function getLatestReading(unitId) {
    if (!isSupabaseConfigured) return null
    const { data, error } = await supabase
      .from('readings')
      .select('*')
      .eq('unit_id', unitId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (error) throw error
    return data
  }

  async function createReading(reading) {
    if (!isSupabaseConfigured) return
    const { data, error } = await supabase
      .from('readings')
      .insert(reading)
      .select()
      .single()

    if (error) throw error
    readings.value.unshift(data)
    return data
  }

  async function markAsPaid(id) {
    if (!isSupabaseConfigured) return
    const { data, error } = await supabase
      .from('readings')
      .update({ is_paid: true, paid_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    const index = readings.value.findIndex((r) => r.id === id)
    if (index !== -1) readings.value[index] = data
    return data
  }

  return { readings, loading, fetchReadings, getLatestReading, createReading, markAsPaid, subscribeRealtime, unsubscribeRealtime }
})
