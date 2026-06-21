<template>
  <header
    class="fixed top-0 left-0 w-full z-50 border-b border-neutral-200 shadow-sm"
    style="background: var(--surface-overlay); backdrop-filter: blur(12px);"
  >
    <div
      class="mx-auto flex w-full max-w-2xl items-center justify-between gap-4 px-6"
      style="height: 64px;"
    >
      <div class="flex min-w-0 items-center gap-3">
        <button
          v-if="showBack"
          type="button"
          aria-label="Go back"
          class="p-2 -ml-2 rounded-xl hover:bg-neutral-100 active:scale-95 shrink-0"
          style="transition: background var(--duration-fast) var(--ease-out), transform var(--duration-fast) var(--ease-in);"
          @click="goBack"
        >
          <span
            class="material-symbols-rounded"
            style="color: var(--neutral-700);"
          >arrow_back</span>
        </button>

        <div class="min-w-0">
          <p
            v-if="eyebrow"
            class="text-label-upper mb-0.5"
            style="color: var(--green-600);"
          >
            {{ eyebrow }}
          </p>
          <h1
            class="text-h4 truncate"
            style="color: var(--neutral-900);"
          >
            {{ title }}
          </h1>
        </div>
      </div>

      <div
        v-if="$slots.right"
        class="shrink-0"
      >
        <slot name="right" />
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';

interface Props {
  title: string;
  eyebrow?: string;
  showBack?: boolean;
  backTo?: string;
}

const props = withDefaults(defineProps<Props>(), {
  eyebrow: '',
  showBack: true,
  backTo: '',
});

const router = useRouter();

function goBack(): void {
  if (props.backTo) {
    router.push(props.backTo);
    return;
  }
  router.back();
}
</script>
