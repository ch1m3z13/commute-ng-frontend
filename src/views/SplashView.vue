<template>
  <ion-page>
    <ion-content class="ion-padding">
      <div class="absolute inset-0 z-0 overflow-hidden">
        <div class="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-primary/5 blur-[120px]" />
        <div class="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] rounded-full bg-primary-container/10 blur-[100px]" />
      </div>

      <main 
        class="relative z-10 w-full max-w-md mx-auto px-6 py-20 flex flex-col items-center justify-center min-h-full text-center"
        aria-live="polite"
        :aria-label="`CommuteNG: ${statusMessage}`"
      >
        <div class="flex flex-col items-center space-y-4 animate-fade-in-up">
          <div 
            class="w-24 h-24 flex items-center justify-center rounded-2xl animate-pulse-slow"
            style="background-color: var(--green-600); box-shadow: 0 8px 32px rgba(22, 163, 74, 0.25);"
          >
            <span class="material-symbols-rounded text-white text-6xl">commute</span>
          </div>
          <h1 
            class="text-5xl font-extrabold tracking-tighter font-headline animate-fade-in-up"
            style="color: var(--green-600);"
          >
            CommuteNG
          </h1>
          <p class="text-sm tracking-wide opacity-70 animate-fade-in-up" style="color: var(--neutral-600);">
            {{ statusMessage }}
          </p>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { authService } from '../services/authService';
import { api } from '../lib/api';

interface StartupProfile {
  displayName?: string;
  nin?: string;
  isVerified?: boolean;
}

const MIN_SPLASH_DURATION_MS = 900;

const router = useRouter();
const statusMessage = ref('Checking your account...');
const loading = ref(false);

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

async function waitForMinimumSplash(startedAt: number): Promise<void> {
  const elapsed = Date.now() - startedAt;
  if (elapsed < MIN_SPLASH_DURATION_MS) {
    await wait(MIN_SPLASH_DURATION_MS - elapsed);
  }
}

function resolveDestination(profile: StartupProfile): string {
  const hasIdentity = Boolean(
    profile.displayName?.trim() &&
      profile.nin?.trim()
  );

  if (!hasIdentity) {
    return '/setup-identity';
  }

  return profile.isVerified ? '/home' : '/verification';
}

async function loadCurrentUserProfile(): Promise<StartupProfile> {
  return api.getMyProfile() as Promise<StartupProfile>;
}

async function bootstrap(): Promise<void> {
  const startedAt = Date.now();
  loading.value = true;

  try {
    const hasSession = authService.isAuthenticated();

    if (!hasSession) {
      statusMessage.value = 'Redirecting to sign in...';
      await waitForMinimumSplash(startedAt);
      await router.replace('/login');
      return;
    }

    statusMessage.value = 'Loading your profile...';
    const profile = await loadCurrentUserProfile();
    const destination = resolveDestination(profile);

    statusMessage.value =
      destination === '/home'
        ? 'Opening your dashboard...'
        : destination === '/verification'
          ? 'Checking your verification status...'
          : 'Finishing account setup...';

    await waitForMinimumSplash(startedAt);
    await router.replace(destination);
  } catch {
    statusMessage.value = 'Redirecting to sign in...';
    await waitForMinimumSplash(startedAt);
    await router.replace('/login');
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void bootstrap();
});
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
