<template>
  <ion-modal
    :is-open="isOpen"
    @did-dismiss="handleDismiss"
  >
    <ion-header>
      <ion-toolbar>
        <ion-title>Session Expired</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="flex flex-col gap-4">
        <div class="text-center">
          <ion-icon
            :icon="warningOutline"
            class="text-6xl mb-4"
            style="color: var(--gold-500);"
          />
          <h2 class="text-lg font-semibold mb-2">
            Your session has expired
          </h2>
          <p class="text-sm text-gray-600">
            {{ sessionMessage }}
          </p>
        </div>

        <div
          v-if="showCountdown"
          class="text-center text-sm text-gray-500"
        >
          Redirecting in {{ countdownSeconds }}s...
        </div>

        <div class="flex flex-col gap-2">
          <ion-button
            expand="block"
            @click="handleReLogin"
          >
            Log In Again
          </ion-button>
          <ion-button
            expand="block"
            fill="outline"
            @click="handleDismiss"
          >
            Return Home
          </ion-button>
        </div>
      </div>
    </ion-content>
  </ion-modal>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonIcon,
} from '@ionic/vue';
import { warningOutline } from 'ionicons/icons';
import { sessionManager, type SessionEvent } from '../services/sessionManager';
import { authService } from '../services/authService';
import { sessionCache } from '../services/sessionCache';

const router = useRouter();
const isOpen = ref(false);
const eventType = ref<SessionEvent>('expired');
const countdownSeconds = ref(5);
const countdownInterval = ref<number | null>(null);
const showCountdown = ref(false);
const returnUrl = ref<string | null>(null);

const sessionMessage = computed(() => {
  switch (eventType.value) {
    case 'invalid':
      return 'Your login session is no longer valid. Please log in again.';
    case 'unauthorized':
      return "You don't have permission to access this resource.";
    case 'expired':
    default:
      return 'Your session timed out for security. Please log in again to continue.';
  }
});

const handleReLogin = async () => {
  isOpen.value = false;
  countdownSeconds.value = 5;
  if (countdownInterval.value) {
    clearInterval(countdownInterval.value);
  }
  sessionManager.clear();
  if (returnUrl.value) {
    sessionCache.set('sessionRecoveryUrl', returnUrl.value, authService.getCurrentUid());
  }
  await router.push('/login');
};

const handleDismiss = async () => {
  isOpen.value = false;
  countdownSeconds.value = 5;
  if (countdownInterval.value) {
    clearInterval(countdownInterval.value);
  }
  sessionManager.clear();
  await router.push('/home');
};

const startCountdown = () => {
  showCountdown.value = true;
  countdownSeconds.value = 5;
  countdownInterval.value = window.setInterval(() => {
    countdownSeconds.value--;
    if (countdownSeconds.value <= 0) {
      if (countdownInterval.value) {
        clearInterval(countdownInterval.value);
      }
      handleDismiss();
    }
  }, 1000);
};

const handleSessionExpired = () => {
  eventType.value = 'expired';
  returnUrl.value = router.currentRoute.value.fullPath;
  isOpen.value = true;
  startCountdown();
};

const handleSessionInvalid = () => {
  eventType.value = 'invalid';
  returnUrl.value = router.currentRoute.value.fullPath;
  isOpen.value = true;
  showCountdown.value = false;
};

const handleSessionUnauthorized = () => {
  eventType.value = 'unauthorized';
  returnUrl.value = null;
  isOpen.value = true;
  showCountdown.value = false;
};

let unsubscribers: (() => void)[] = [];

onMounted(() => {
  unsubscribers.push(sessionManager.on('expired', handleSessionExpired));
  unsubscribers.push(sessionManager.on('invalid', handleSessionInvalid));
  unsubscribers.push(sessionManager.on('unauthorized', handleSessionUnauthorized));
});

onUnmounted(() => {
  unsubscribers.forEach(unsub => unsub());
  if (countdownInterval.value) {
    clearInterval(countdownInterval.value);
  }
});
</script>

<style scoped>
:deep(.modal-wrapper) {
  --backdrop-opacity: 0.5;
}
</style>
