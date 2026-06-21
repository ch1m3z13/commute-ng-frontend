<template>
  <ion-app>
    <a
      href="#main-content"
      class="skip-link"
    >Skip to content</a>
    <ion-router-outlet />
    <SessionExpiredModal />
  </ion-app>
</template>

<script setup lang="ts">
import { IonApp, IonRouterOutlet } from '@ionic/vue';
import SessionExpiredModal from './components/SessionExpiredModal.vue';
</script>

<style>
.skip-link {
  position: absolute;
  top: -100%;
  left: var(--space-4);
  z-index: 9999;
  padding: 8px 16px;
  background: var(--green-600);
  color: #fff;
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 0.9375rem;
  border-radius: var(--radius-md);
  text-decoration: none;
  transition: top var(--duration-fast) var(--ease-out);
}
.skip-link:focus {
  top: var(--space-4);
}
</style>
