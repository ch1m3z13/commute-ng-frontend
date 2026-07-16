<template>
  <template v-if="loading">
    <slot name="loading">
      <div
        class="flex flex-col items-center py-16"
        role="status"
        aria-live="polite"
        :aria-label="loadingText || 'Loading...'"
      >
        <ion-spinner color="primary" />
        <p
          v-if="loadingText"
          class="text-body-sm mt-5"
          style="color: var(--neutral-600);"
        >
          {{ loadingText }}
        </p>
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
        <div class="w-20 h-20 bg-error-soft-strong rounded-full flex items-center justify-center mx-auto mb-6">
          <span
            class="material-symbols-rounded text-error-strong"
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
import { IonSpinner } from '@ionic/vue';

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
</style>
