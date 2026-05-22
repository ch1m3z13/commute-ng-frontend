<template>
  <nav class="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-6 pt-3 bg-white/80 backdrop-blur-xl shadow-[0_-4px_24px_rgba(0,0,0,0.06)] z-50 rounded-t-2xl">
    <button
      v-for="item in items"
      :key="item.path"
      @click="goTo(item.path)"
      class="flex flex-col items-center justify-center px-3 py-1 transition-all"
      :class="isActive(item.path) ? 'text-primary bg-primary/5 rounded-xl' : 'text-stone-400 hover:text-primary'"
      type="button"
    >
      <span class="material-symbols-outlined" :style="iconStyle(item.path)">
        {{ item.icon }}
      </span>
      <span class="font-body text-[11px] font-medium tracking-wide">{{ item.label }}</span>
    </button>
  </nav>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

const router = useRouter();
const route = useRoute();

const items: NavItem[] = [
  { path: '/home', label: 'Home', icon: 'home' },
  { path: '/find-ride', label: 'Find Ride', icon: 'search' },
  { path: '/offer-ride', label: 'Offer Ride', icon: 'directions_car' },
  { path: '/account', label: 'Profile', icon: 'person' },
];

function isActive(path: string): boolean {
  return route.path === path || route.path.startsWith(`${path}/`);
}

function iconStyle(path: string): Record<string, string> | undefined {
  if (!isActive(path)) return undefined;
  return {
    fontVariationSettings: "'FILL' 1",
  };
}

function goTo(path: string): void {
  router.push(path);
}
</script>
