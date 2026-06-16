<template>
  <ion-page>
    <ion-content class="ion-padding">
      <div class="absolute inset-0 z-0 overflow-hidden">
        <div class="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-primary/5 blur-[120px]"></div>
        <div class="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] rounded-full bg-primary-container/10 blur-[100px]"></div>
      </div>

      <main class="relative z-10 w-full max-w-md mx-auto px-6 py-20 flex flex-col items-center justify-center min-h-full text-center">
        <div class="flex flex-col items-center space-y-4 animate-fade-in-up">
          <div class="w-24 h-24 bg-primary flex items-center justify-center rounded-2xl shadow-2xl shadow-primary/30">
            <span class="material-symbols-rounded text-on-primary text-6xl animate-spin-slow">progress_activity</span>
          </div>
          <h1 class="text-5xl font-extrabold tracking-tighter text-primary font-headline animate-fade-in-up">
            CommuteNG
          </h1>
          <p class="text-on-surface-variant text-sm tracking-wide opacity-70 animate-fade-in-up">
            Loading...
          </p>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { authService } from '../services/authService';
import { api } from '../lib/api';

const router = useRouter();

onMounted(async () => {
  const hash = window.location.hash;
  const params = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);
  const token = params.get('token');
  const refreshToken = params.get('refreshToken');

  if (token) {
    authService.setAccessToken(token);
    if (refreshToken) {
      authService.setRefreshToken(refreshToken);
    }
    window.history.replaceState({}, '', window.location.pathname + window.location.search);

    try {
      const profileResponse = await api.getMyProfile();
      const profile = profileResponse.user;
      const hasIdentity = Boolean(
        profile.displayName && String(profile.displayName).trim() &&
        profile.nin && String(profile.nin).trim()
      );
      if (!hasIdentity) {
        router.replace('/setup-identity');
      } else if (!profile.isVerified) {
        router.replace('/verification');
      } else {
        router.replace('/home');
      }
    } catch {
      router.replace('/setup-identity');
    }
    return;
  }

  if (authService.isAuthenticated()) {
    router.replace('/home');
  } else {
    router.replace('/login');
  }
});
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
