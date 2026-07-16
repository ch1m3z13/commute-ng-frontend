<template>
  <div :class="['skeleton-loader', `skeleton-${variant}`]" v-bind="$attrs">
    <template v-if="variant === 'card'">
      <div class="skeleton skeleton-line" style="width: 60%; height: 16px;" />
      <div class="skeleton skeleton-line" style="width: 40%; height: 12px;" />
    </template>
    <template v-else-if="variant === 'list-item'">
      <div class="skeleton skeleton-circle" style="width: 48px; height: 48px;" />
      <div class="skeleton-list-lines">
        <div class="skeleton skeleton-line" style="width: 50%; height: 14px;" />
        <div class="skeleton skeleton-line" style="width: 30%; height: 12px;" />
      </div>
    </template>
    <template v-else-if="variant === 'avatar'">
      <div class="skeleton skeleton-circle" :style="{ width: size + 'px', height: size + 'px' }" />
    </template>
    <template v-else>
      <div
        v-for="n in lines"
        :key="n"
        class="skeleton skeleton-line"
        :style="{ width: n === lines ? '60%' : '100%', height: '14px' }"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'card' | 'list-item' | 'avatar' | 'lines';
  lines?: number;
  size?: number;
}>(), {
  variant: 'lines',
  lines: 3,
  size: 48,
});
</script>

<style scoped>
.skeleton-loader {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.skeleton-list-item {
  display: flex;
  align-items: center;
  gap: 12px;
}
.skeleton-list-lines {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
}
.skeleton-line {
  border-radius: 6px;
}
.skeleton-circle {
  border-radius: var(--radius-full);
  flex-shrink: 0;
}
</style>
