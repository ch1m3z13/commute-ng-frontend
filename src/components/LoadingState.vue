<template>
  <template v-if="loading">
    <slot name="loading">
      <div class="text-center py-16">
        <ion-spinner name="dots" color="primary"></ion-spinner>
        <p v-if="loadingText" class="text-on-surface-variant mt-4">{{ loadingText }}</p>
      </div>
    </slot>
  </template>

  <template v-else-if="error">
    <slot name="error" :error="error" :retry="retry">
      <div class="text-center py-16">
        <div class="w-20 h-20 bg-error-container rounded-full flex items-center justify-center mx-auto mb-6">
          <span class="material-symbols-outlined text-4xl text-on-error-container">error</span>
        </div>
        <h3 class="text-xl font-headline font-bold text-on-surface mb-2">{{ errorTitle }}</h3>
        <p class="text-on-surface-variant text-sm max-w-xs mx-auto mb-6">{{ error }}</p>
        <button
          v-if="showRetry"
          @click="retry"
          class="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all"
        >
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
