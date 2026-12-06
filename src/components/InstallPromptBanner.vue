<template>
  <div
    v-if="available"
    class="install-banner"
  >
    <div class="flex items-center gap-3 min-w-0">
      <span class="material-symbols-rounded text-primary" style="font-size:24px; flex-shrink:0;">install_mobile</span>
      <div class="min-w-0">
        <p class="font-semibold text-neutral-900 text-sm">Install CommuteNG</p>
        <p class="text-xs text-neutral-500">Add to your home screen for a faster, app-like experience.</p>
      </div>
    </div>
    <div class="flex items-center gap-2 flex-shrink-0">
      <button
        type="button"
        class="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-bold active:scale-95 transition-all"
        @click="install"
      >
        Install
      </button>
      <button
        type="button"
        aria-label="Dismiss install prompt"
        class="w-8 h-8 flex items-center justify-center rounded-full text-neutral-400 hover:text-neutral-600 transition-colors"
        @click="dismiss"
      >
        <span class="material-symbols-rounded" style="font-size:20px;">close</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useInstallPrompt } from '../composables/useInstallPrompt';

const { available, install, dismiss } = useInstallPrompt();
</script>

<style scoped>
.install-banner {
  display: flex;
  align-items: center;
  gap: 12px;
  justify-content: space-between;
  width: 100%;
  padding: 12px 14px;
  background: #ffffff;
  border: 1px solid var(--neutral-200);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
}
</style>
