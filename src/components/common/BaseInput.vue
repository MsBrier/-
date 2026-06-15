<template>
  <div class="input-group" :class="{ 'input-error': error }">
    <label v-if="label" class="input-label">{{ label }}</label>
    <div class="input-wrapper">
      <span v-if="prefixIcon" class="input-prefix">{{ prefixIcon }}</span>
      <input
        ref="inputRef"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :maxlength="maxlength"
        :disabled="disabled"
        class="input-field"
        :class="{ 'has-prefix': prefixIcon, 'has-suffix': $slots.suffix || suffixText }"
        @input="$emit('update:modelValue', $event.target.value)"
        @blur="$emit('blur')"
        @focus="$emit('focus')"
      />
      <span v-if="$slots.suffix" class="input-suffix"><slot name="suffix" /></span>
      <span v-else-if="suffixText" class="input-suffix-text">{{ suffixText }}</span>
    </div>
    <p v-if="error" class="input-error-text">{{ error }}</p>
    <p v-else-if="hint" class="input-hint">{{ hint }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
defineProps({
  modelValue: { type: String, default: '' },
  type: { type: String, default: 'text' },
  label: { type: String, default: '' },
  placeholder: { type: String, default: '' },
  prefixIcon: { type: String, default: '' },
  suffixText: { type: String, default: '' },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  maxlength: { type: [String, Number], default: undefined },
  disabled: { type: Boolean, default: false }
})
defineEmits(['update:modelValue', 'blur', 'focus'])
const inputRef = ref(null)
</script>

<style scoped>
.input-group { display: flex; flex-direction: column; gap: 6px; }

.input-label {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-text-secondary);
}

.input-wrapper { position: relative; display: flex; align-items: center; }

.input-prefix {
  position: absolute;
  left: var(--space-md);
  font-size: var(--font-size-lg);
  z-index: 1;
  pointer-events: none;
}

.input-field {
  width: 100%;
  padding: 11px var(--space-md);
  background: var(--color-surface);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-size-base);
  color: var(--color-text-primary);
  transition: all var(--transition-fast);
}

.input-field:focus {
  border-color: var(--color-primary);
  box-shadow: 0 0 0 4px var(--color-primary-bg);
}

.input-field.has-prefix { padding-left: 40px; }
.input-field.has-suffix { padding-right: 80px; }
.input-field:disabled { background: var(--color-border-light); cursor: not-allowed; }

.input-suffix {
  position: absolute;
  right: var(--space-sm);
  display: flex;
  align-items: center;
}

.input-suffix-text {
  position: absolute;
  right: var(--space-md);
  font-size: var(--font-size-sm);
  color: var(--color-text-muted);
}

.input-error .input-field {
  border-color: var(--color-danger);
  box-shadow: 0 0 0 4px var(--color-danger-light);
}

.input-error-text {
  font-size: var(--font-size-xs);
  color: var(--color-danger);
  animation: fadeIn 0.2s ease;
}

.input-hint {
  font-size: var(--font-size-xs);
  color: var(--color-text-muted);
}
</style>
