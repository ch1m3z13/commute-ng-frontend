<template>
  <div :class="['card', { 'card-hoverable': hoverable }]" v-bind="$attrs">
    <slot />
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ hoverable?: boolean }>(), {
  hoverable: true,
});
</script>
