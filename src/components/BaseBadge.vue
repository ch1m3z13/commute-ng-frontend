<template>
  <span :class="['badge', `badge-${variant}`]" v-bind="$attrs">
    <slot />
  </span>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ variant?: 'active' | 'verified' | 'pending' | 'cancelled' | 'error' }>(), {
  variant: 'active',
});
</script>
