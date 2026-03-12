<template>
  <div class="mx-auto min-h-dvh max-w-lg px-4 pt-6 md:max-w-none md:px-6 lg:px-8" :class="paddingBottom">
    <slot />
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  pb: { type: String, default: 'pb-24 md:pb-8' },
})

const paddingBottom = computed(() => props.pb)
</script>
