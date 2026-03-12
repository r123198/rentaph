<script setup>
import { useRouter } from 'vue-router'
import { PhArrowLeft } from '@phosphor-icons/vue'

const router = useRouter()

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  backTo: { type: String, default: '' },
})
</script>

<template>
  <div class="mb-6 flex items-center gap-3">
    <button
      v-if="backTo"
      @click="router.push(backTo)"
      class="rounded-xl bg-japandi-surface p-2.5 text-japandi-muted transition-colors hover:text-japandi-text"
    >
      <PhArrowLeft :size="20" weight="light" />
    </button>
    <div>
      <h1 class="text-xl font-bold text-japandi-text">{{ title }}</h1>
      <p v-if="subtitle" class="text-base text-japandi-muted">{{ subtitle }}</p>
    </div>
    <div class="ml-auto">
      <slot name="actions" />
    </div>
  </div>
</template>
