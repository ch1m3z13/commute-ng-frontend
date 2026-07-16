<template>
  <div class="field">
    <label
      v-if="label"
      :for="inputId"
      class="field-label"
    >
      {{ label }}
      <span
        v-if="required"
        aria-hidden="true"
      >*</span>
    </label>
    <input
      :id="inputId"
      :type="type"
      :value="modelValue"
      :inputmode="inputmode"
      :pattern="pattern"
      :maxlength="maxlength"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      :autocomplete="autocomplete"
      :aria-required="required ? 'true' : undefined"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
      :class="['input', mono ? 'input-mono' : '', { 'input-error': error }]"
      v-bind="$attrs"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    >
    <div class="field-meta">
      <p
        v-if="error"
        :id="errorId"
        class="field-error"
        role="alert"
      >
        {{ error }}
      </p>
      <p
        v-else-if="helper"
        :id="helperId"
        class="field-helper"
      >
        {{ helper }}
      </p>
      <span
        v-if="counter"
        class="field-counter"
        :style="{ color: counterComplete ? 'var(--green-600)' : 'var(--neutral-500)' }"
      >{{ counter }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  modelValue?: string;
  label?: string;
  type?: 'text' | 'email' | 'search' | 'none' | 'tel' | 'url' | 'numeric' | 'decimal' | 'password' | 'time' | 'date';
  placeholder?: string;
  helper?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  mono?: boolean;
  inputmode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';
  pattern?: string;
  maxlength?: number;
  autocomplete?: string;
  counter?: string;
  counterComplete?: boolean;
  id?: string;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  label: '',
  type: 'text',
  placeholder: '',
  helper: '',
  error: '',
  required: false,
  disabled: false,
  mono: false,
  inputmode: undefined,
  pattern: undefined,
  maxlength: undefined,
  autocomplete: '',
  counter: '',
  counterComplete: false,
  id: '',
});

defineEmits<{ 'update:modelValue': [value: string] }>();

const inputId = computed(() => props.id || `input-${props.label?.toLowerCase().replace(/\s+/g, '-') || 'field'}`);
const errorId = computed(() => `${inputId.value}-error`);
const helperId = computed(() => `${inputId.value}-helper`);

const describedBy = computed(() => {
  if (props.error) return errorId.value;
  if (props.helper) return helperId.value;
  return undefined;
});
</script>

<style scoped>
.field-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 20px;
}
.field-counter {
  font-size: 0.75rem;
  font-weight: 600;
  font-family: var(--font-body);
  margin-left: auto;
}
.input-error {
  border-color: var(--color-error) !important;
}
</style>
