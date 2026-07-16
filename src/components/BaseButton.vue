<template>
  <component
    :is="tag"
    :type="tag === 'button' ? type : undefined"
    :disabled="disabled || loading"
    :aria-disabled="disabled || loading ? 'true' : undefined"
    :aria-label="ariaLabel"
    :class="['btn', variantClass, sizeClass, { 'btn-loading': loading }]"
    v-bind="$attrs"
  >
    <span
      v-if="loading"
      class="material-symbols-rounded animate-spin-slow"
      style="font-size: 20px;"
    >progress_activity</span>
    <span
      v-else-if="icon"
      class="material-symbols-rounded"
      :style="{ fontSize: iconSize + 'px' }"
    >{{ icon }}</span>
    <slot />
  </component>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  variant?: 'primary' | 'secondary' | 'ghost' | 'icon' | 'social';
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  iconSize?: number;
  type?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
  size?: 'sm' | 'md' | 'lg';
  href?: string;
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  disabled: false,
  loading: false,
  icon: '',
  iconSize: 20,
  type: 'button',
  ariaLabel: '',
  size: 'md',
  href: '',
});

const tag = computed(() => props.href ? 'a' : 'button');

const variantClass = computed(() => `btn-${props.variant}`);

const sizeClass = computed(() => {
  if (props.variant === 'icon') return '';
  return `btn-size-${props.size}`;
});
</script>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: var(--font-body);
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  transition: background var(--duration-fast) var(--ease-out),
              box-shadow var(--duration-fast) var(--ease-out),
              transform var(--duration-fast) var(--ease-spring),
              border-color var(--duration-fast) var(--ease-out);
}
.btn:active:not(:disabled) {
  transform: scale(0.97);
}
.btn:focus-visible {
  box-shadow: var(--shadow-glow);
  outline: none;
}
.btn:disabled {
  pointer-events: none;
}

.btn-primary {
  background: var(--green-600);
  color: #fff;
  border: none;
  border-radius: var(--radius-md);
  box-shadow: 0 2px 8px rgba(22,163,74,0.25);
}
.btn-primary:hover:not(:disabled) {
  background: var(--green-700);
  box-shadow: 0 4px 12px rgba(22,163,74,0.3);
}
.btn-primary:active:not(:disabled) {
  background: var(--green-800);
}
.btn-primary:disabled {
  background: var(--neutral-200);
  color: var(--neutral-500);
  box-shadow: none;
}

.btn-secondary {
  background: transparent;
  color: var(--neutral-800);
  border: 1.5px solid var(--neutral-300);
  border-radius: var(--radius-md);
}
.btn-secondary:hover:not(:disabled) {
  background: var(--neutral-100);
}
.btn-secondary:active:not(:disabled) {
  background: var(--neutral-200);
}
.btn-secondary:disabled {
  opacity: 0.5;
}

.btn-ghost {
  background: transparent;
  color: var(--green-600);
  border: none;
  border-radius: var(--radius-md);
}
.btn-ghost:hover:not(:disabled) {
  background: var(--green-50);
}

.btn-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  min-width: 44px;
  min-height: 44px;
  background: transparent;
  color: var(--neutral-700);
  border: none;
  border-radius: var(--radius-md);
}
.btn-icon:hover:not(:disabled) {
  background: var(--neutral-100);
}
.btn-icon:active:not(:disabled) {
  background: var(--green-100);
  color: var(--green-600);
}

.btn-social {
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
  width: 100%;
  background: #fff;
  border: 1.5px solid var(--neutral-300);
  border-radius: var(--radius-md);
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--neutral-900);
}
.btn-social:hover:not(:disabled) {
  background: var(--neutral-50);
}

.btn-size-sm {
  padding: 10px 16px;
  font-size: 0.8125rem;
}
.btn-size-md {
  padding: 14px 24px;
  font-size: 0.875rem;
}
.btn-size-lg {
  padding: 14px 28px;
  font-size: 0.9375rem;
}

.btn-loading {
  opacity: 0.85;
}

@keyframes spinSlow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.animate-spin-slow { animation: spinSlow 1.5s linear infinite; }
</style>
