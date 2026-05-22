<template>
  <header class="fixed top-0 left-0 w-full z-50 bg-white/80 backdrop-blur-md shadow-sm shadow-black/5">
    <div class="mx-auto flex h-16 w-full max-w-2xl items-center justify-between gap-4 px-6">
      <div class="flex min-w-0 items-center gap-3">
        <button
          v-if="showBack"
          type="button"
          @click="goBack"
          class="p-2 -ml-2 rounded-xl hover:bg-stone-100/50 transition-colors active:scale-95 duration-200 shrink-0"
        >
          <span class="material-symbols-outlined text-primary">arrow_back</span>
        </button>

        <div class="min-w-0">
          <p v-if="eyebrow" class="text-[10px] font-bold uppercase tracking-[0.2em] text-primary mb-0.5">
            {{ eyebrow }}
          </p>
          <h1 class="text-xl font-extrabold tracking-tighter text-primary font-headline truncate">
            {{ title }}
          </h1>
        </div>
      </div>

      <div v-if="$slots.right" class="shrink-0">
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
