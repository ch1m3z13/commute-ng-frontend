<template>
  <div class="empty-state">
    <slot name="icon">
      <span
        v-if="icon"
        class="material-symbols-rounded empty-state-icon"
      >{{ icon }}</span>
    </slot>
    <h3 class="text-h3" style="color: var(--neutral-900);">
      {{ title }}
    </h3>
    <p class="empty-state-body">
      {{ body }}
    </p>
    <slot />
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  icon?: string;
  title: string;
  body?: string;
}>(), {
  icon: '',
  body: '',
});
</script>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 32px 24px;
  background: var(--surface-card);
  border: 1.5px dashed var(--neutral-300);
  border-radius: var(--radius-lg);
}
.empty-state-icon {
  font-size: 48px;
  color: var(--neutral-300);
  margin-bottom: 16px;
}
.empty-state-body {
  color: var(--neutral-600);
  font-size: 0.9375rem;
  line-height: 1.6;
  max-width: 280px;
  margin-top: 8px;
}
</style>
