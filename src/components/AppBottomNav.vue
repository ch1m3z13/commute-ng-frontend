<template>
  <nav
    class="fixed bottom-0 left-0 w-full flex justify-around items-start z-50 border-t"
    style="background: var(--surface-overlay); backdrop-filter: blur(20px); border-color: var(--neutral-200); padding-top: 12px; padding-bottom: max(env(safe-area-inset-bottom), 24px);"
    aria-label="Main navigation"
  >
    <button
      v-for="item in items"
      :key="item.path"
      @click="goTo(item.path)"
      class="nav-btn"
      :class="isActive(item.path) ? 'nav-btn-active' : 'nav-btn-inactive'"
      type="button"
      :aria-current="isActive(item.path) ? 'page' : undefined"
    >
      <span
        class="material-symbols-rounded nav-icon"
        :class="{ 'nav-icon-filled': isActive(item.path) }"
      >
        {{ isActive(item.path) ? item.iconFilled : item.icon }}
      </span>
      <span class="nav-label">{{ item.label }}</span>
    </button>
  </nav>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router';

interface NavItem {
  path: string;
  label: string;
  icon: string;
  iconFilled: string;
}

const router = useRouter();
const route = useRoute();

const items: NavItem[] = [
  { path: '/home',         label: 'Home',       icon: 'home',           iconFilled: 'home' },
  { path: '/find-ride',   label: 'Find Ride',  icon: 'search',         iconFilled: 'search' },
  { path: '/offer-ride',  label: 'Offer Ride', icon: 'directions_car', iconFilled: 'directions_car' },
  { path: '/account',      label: 'Profile',   icon: 'person',         iconFilled: 'person' },
];

function isActive(path: string): boolean {
  return route.path === path || route.path.startsWith(`${path}/`);
}

function goTo(path: string): void {
  router.push(path);
}
</script>

<style scoped>
.nav-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  padding: 8px 12px;
  border-radius: var(--radius-md);
  transition: background 0.15s ease, color 0.15s ease;
  min-width: 64px;
  cursor: pointer;
  border: none;
  background: transparent;
}

.nav-btn-active {
  color: var(--green-600);
  background: var(--green-50);
}

.nav-btn-inactive {
  color: var(--neutral-500);
  background: transparent;
}

.nav-btn-inactive:hover {
  color: var(--green-600);
  background: var(--green-50);
}

.nav-icon {
  display: block;
}

.nav-icon-filled {
  font-variation-settings: 'opsz' 24, 'wght' 600, 'FILL' 1, 'GRAD' 0;
}

.nav-label {
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1;
}
</style>
