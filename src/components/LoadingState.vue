<template>
  <template v-if="loading">
    <slot name="loading">
      <div
        class="flex flex-col items-center py-16"
        role="status"
        aria-live="polite"
      >
        <div class="relative w-16 h-16">
          <div class="absolute inset-0 rounded-full border-4 border-neutral-200" />
          <div class="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin-slow" />
        </div>
        <p
          v-if="loadingText"
          class="text-neutral-600 text-sm mt-5"
        >
          {{ loadingText }}
        </p>
        <span class="sr-only">Loading...</span>
      </div>
    </slot>
  </template>

  <template v-else-if="error">
    <slot
      name="error"
      :error="error"
      :retry="retry"
    >
      <div class="flex flex-col items-center py-16">
        <div class="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <span
            class="material-symbols-rounded text-red-500"
            style="font-size:40px;"
          >error</span>
        </div>
        <h3 class="text-xl font-headline font-bold text-neutral-900 mb-2">
          {{ errorTitle }}
        </h3>
        <p class="text-neutral-600 text-sm max-w-xs mx-auto mb-6">
          {{ error }}
        </p>
        <button
          v-if="showRetry"
          type="button"
          class="btn-primary"
          @click="retry"
        >
          <span
            class="material-symbols-rounded"
            style="font-size:18px;"
          >refresh</span>
          Retry
        </button>
      </div>
    </slot>
  </template>

  <template v-else>
    <slot />
  </template>
</template>

<script setup lang="ts">
defineProps<{
  loading: boolean;
  error: string;
  loadingText?: string;
  errorTitle?: string;
  showRetry?: boolean;
}>();

const emit = defineEmits<{
  retry: [];
}>();

function retry() {
  emit('retry');
}
</script>

<style scoped>
/* Primary button */
.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: var(--green-600);
  color: #fff;
  border: none;
  border-radius: var(--radius-md);
  padding: 12px 24px;
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 0.875rem;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(22,163,74,0.25);
  transition: background 0.15s, transform 0.1s;
}

.btn-primary:hover { background: var(--green-700); }
.btn-primary:active { transform: scale(0.97); }
.btn-primary:focus-visible { box-shadow: var(--shadow-glow); outline: none; }

/* Screen-reader only */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}

@keyframes spinSlow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.animate-spin-slow { animation: spinSlow 1.5s linear infinite; }
</style>
