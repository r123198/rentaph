<script setup>
import { ref, computed, watch } from 'vue'

const model = defineModel()

const props = defineProps({
  label: { type: String, default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  required: { type: Boolean, default: false },
  inputmode: { type: String, default: '' },
  step: { type: String, default: '' },
  min: { type: [String, Number], default: '' },
  max: { type: [String, Number], default: '' },
  minlength: { type: [String, Number], default: '' },
  maxlength: { type: [String, Number], default: '' },
  size: { type: String, default: 'md' },
  autofocus: { type: Boolean, default: false },
  pattern: { type: String, default: '' },
  rules: { type: Array, default: () => [] },
  validateOn: { type: String, default: 'blur' },
})

const touched = ref(false)
const focused = ref(false)

// Built-in validation based on type and props
const error = computed(() => {
  if (!touched.value) return ''
  const val = model.value

  // Required
  if (props.required && (val === '' || val === null || val === undefined)) {
    return `${props.label || 'This field'} is required`
  }

  // Skip further checks if empty and not required
  if (!val && val !== 0) return ''

  const strVal = String(val)

  // Email
  if (props.type === 'email' && strVal) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(strVal)) return 'Please enter a valid email address'
  }

  // Phone (PH format)
  if (props.type === 'tel' && strVal) {
    const cleaned = strVal.replace(/[\s\-()]/g, '')
    if (!/^(\+?63|0)\d{10}$/.test(cleaned) && !/^\d{11}$/.test(cleaned)) {
      return 'Please enter a valid phone number (e.g. 09171234567)'
    }
  }

  // Number validations
  if (props.type === 'number' && strVal) {
    const num = Number(val)
    if (isNaN(num)) return 'Please enter a valid number'
    if (props.min !== '' && num < Number(props.min)) return `Minimum value is ${props.min}`
    if (props.max !== '' && num > Number(props.max)) return `Maximum value is ${props.max}`
  }

  // Min/Max length
  if (props.minlength && strVal.length < Number(props.minlength)) {
    return `Must be at least ${props.minlength} characters`
  }
  if (props.maxlength && strVal.length > Number(props.maxlength)) {
    return `Must be no more than ${props.maxlength} characters`
  }

  // Pattern
  if (props.pattern && strVal) {
    const regex = new RegExp(props.pattern)
    if (!regex.test(strVal)) return 'Invalid format'
  }

  // Custom rules: array of { test: (val) => bool, message: string }
  for (const rule of props.rules) {
    if (!rule.test(val)) return rule.message
  }

  return ''
})

const hasError = computed(() => touched.value && error.value)

function handleBlur() {
  focused.value = false
  touched.value = true
}

function handleFocus() {
  focused.value = true
}

function handleInput() {
  if (props.validateOn === 'input') {
    touched.value = true
  }
}

// Expose for parent form validation
defineExpose({ error, touched, validate: () => { touched.value = true; return !error.value } })
</script>

<template>
  <div>
    <label v-if="label" class="mb-1.5 flex items-baseline gap-1 text-base font-semibold text-japandi-text">
      {{ label }}
      <span v-if="required" class="text-xs text-japandi-danger">*</span>
    </label>
    <input
      v-model="model"
      :type="type"
      :placeholder="placeholder"
      :required="required"
      :inputmode="inputmode || undefined"
      :step="step || undefined"
      :min="min !== '' ? min : undefined"
      :max="max !== '' ? max : undefined"
      :minlength="minlength || undefined"
      :maxlength="maxlength || undefined"
      :autofocus="autofocus"
      class="w-full rounded-xl border bg-white px-4 text-japandi-text placeholder:text-japandi-muted/60 outline-none transition-colors"
      :class="[
        size === 'lg' ? 'py-4 text-2xl font-bold' : 'py-3 text-sm',
        hasError
          ? 'border-japandi-danger focus:border-japandi-danger focus:ring-1 focus:ring-japandi-danger/20'
          : 'border-japandi-muted/25 focus:border-japandi-primary focus:ring-1 focus:ring-japandi-primary/20',
      ]"
      @blur="handleBlur"
      @focus="handleFocus"
      @input="handleInput"
    />
    <p v-if="hasError" class="mt-1 text-xs font-medium text-japandi-danger">{{ error }}</p>
    <p v-if="maxlength && !hasError && model" class="mt-1 text-xs text-japandi-muted">
      {{ String(model).length }}/{{ maxlength }}
    </p>
  </div>
</template>
