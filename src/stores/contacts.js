import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'

export const useContactsStore = defineStore('contacts', () => {
  const contacts = ref([])
  const loading = ref(false)

  async function fetchContacts() {
    if (!isSupabaseConfigured) return
    loading.value = true
    const { data, error } = await supabase
      .from('service_contacts')
      .select('*')
      .order('name', { ascending: true })

    if (error) throw error
    contacts.value = data
    loading.value = false
  }

  async function createContact(contact) {
    if (!isSupabaseConfigured) return
    const { data, error } = await supabase
      .from('service_contacts')
      .insert(contact)
      .select()
      .single()

    if (error) throw error
    contacts.value.push(data)
    contacts.value.sort((a, b) => a.name.localeCompare(b.name))
    return data
  }

  async function updateContact(id, updates) {
    if (!isSupabaseConfigured) return
    const { data, error } = await supabase
      .from('service_contacts')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    const index = contacts.value.findIndex((c) => c.id === id)
    if (index !== -1) contacts.value[index] = data
    return data
  }

  async function deleteContact(id) {
    if (!isSupabaseConfigured) return
    const { error } = await supabase.from('service_contacts').delete().eq('id', id)
    if (error) throw error
    contacts.value = contacts.value.filter((c) => c.id !== id)
  }

  return { contacts, loading, fetchContacts, createContact, updateContact, deleteContact }
})
