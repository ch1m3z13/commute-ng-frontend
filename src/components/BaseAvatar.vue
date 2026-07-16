<template>
  <div
    :class="['avatar', sizeClass, { 'avatar-verified': verified }]"
    v-bind="$attrs"
  >
    <img
      v-if="src && !imgError"
      :src="src"
      :alt="alt || name"
      @error="imgError = true"
    >
    <span v-else>{{ initials }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

interface Props {
  src?: string | null;
  name?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg';
  verified?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  src: '',
  name: '',
  alt: '',
  size: 'md',
  verified: false,
});

const imgError = ref(false);

const initials = computed(() => {
  if (!props.name) return '?';
  return props.name
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
});

const sizeClass = computed(() => `avatar-${props.size}`);
</script>
