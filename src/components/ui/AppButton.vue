<script setup>
defineProps({
  variant: { type: String, default: 'primary' },
  disabled: { type: Boolean, default: false },
  type: { type: String, default: 'button' },
  full: { type: Boolean, default: true },
})
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    class="rounded-xl px-5 py-3.5 text-sm font-semibold transition-colors disabled:opacity-50"
    :class="[
      full ? 'w-full' : '',
      variant === 'primary' ? 'bg-japandi-primary text-white hover:bg-japandi-primary/90' : '',
      variant === 'secondary' ? 'border border-japandi-muted/30 bg-japandi-bg text-japandi-text hover:bg-japandi-surface' : '',
      variant === 'outline' ? 'border border-japandi-muted/30 bg-white text-japandi-text hover:bg-japandi-surface' : '',
    ]"
  >
    <slot />
  </button>
</template>
