<template>
  <ion-app>
    <ion-router-outlet />
    <SessionExpiredModal />
  </ion-app>
</template>

<script setup lang="ts">
import { IonApp, IonRouterOutlet } from '@ionic/vue';
import SessionExpiredModal from './components/SessionExpiredModal.vue';
</script>
