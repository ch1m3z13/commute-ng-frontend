<template>
  <ion-page>
    <ion-content class="ion-padding">
      <div class="absolute inset-0 z-0 overflow-hidden">
        <div class="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-primary/5 blur-[120px]"></div>
        <div class="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] rounded-full bg-primary-container/10 blur-[100px]"></div>
      </div>

      <main class="relative z-10 w-full max-w-md mx-auto px-6 py-20 flex flex-col items-center justify-between min-h-full text-center">
        <div class="flex flex-col items-center space-y-4">
          <div class="w-20 h-20 bg-primary flex items-center justify-center rounded-xl shadow-2xl shadow-primary/20">
            <span class="material-symbols-outlined text-on-primary text-5xl">commute</span>
          </div>
          <h1 class="text-4xl font-extrabold tracking-tighter text-primary font-headline">
            CommuteNG
          </h1>
        </div>

        <div class="space-y-6">
          <h2 class="text-2xl font-bold text-on-surface leading-tight tracking-tight font-headline">
            Exclusive Commuting for Abuja Professionals
          </h2>
          <p class="text-on-surface-variant text-sm leading-relaxed max-w-[280px] mx-auto opacity-80">
            Connect with fellow executives for a seamless, secure, and sophisticated ride across the capital.
          </p>
        </div>

        <div class="w-full space-y-8">
          <button
            @click="handleGoogleLogin"
            :disabled="loading"
            class="group relative w-full flex items-center justify-center space-x-3 bg-white hover:bg-surface-container-low border border-outline-variant/20 px-6 py-4 rounded-xl transition-all duration-300 shadow-sm active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span v-if="loading" class="material-symbols-outlined text-xl animate-spin">progress_activity</span>
            <img v-else alt="Google Logo" class="w-6 h-6" src="https://www.google.com.tw/images/branding/googlelogo/1x/googlelogo_color_42x20dp.png" />
            <span class="text-on-surface font-semibold text-[15px] tracking-tight">{{ loading ? 'Signing in...' : 'Continue with Google' }}</span>
          </button>

          <button
            @click="handleLinkedInLogin"
            :disabled="loading"
            class="group relative w-full flex items-center justify-center space-x-3 bg-[#0077B5] hover:bg-[#006399] text-white border border-[#0077B5]/20 px-6 py-4 rounded-xl transition-all duration-300 shadow-sm active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
            <span class="text-white font-semibold text-[15px] tracking-tight">Continue with LinkedIn</span>
          </button>

          <div v-if="errorMessage" class="bg-error-container text-on-error-container text-xs font-medium px-4 py-3 rounded-lg">
            {{ errorMessage }}
          </div>

          <div class="pt-4">
            <p class="text-[11px] text-on-surface-variant font-medium tracking-wide uppercase opacity-60">
              Verified Corporate Access Only
            </p>
          </div>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { ref } from 'vue';
import { authService } from '../services/authService';

const loading = ref(false);
const errorMessage = ref('');

const handleGoogleLogin = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    await authService.signInWithGoogle();
  } catch (error: any) {
    errorMessage.value = error.message || 'Sign-in failed. Please try again.';
    loading.value = false;
  }
};

const handleLinkedInLogin = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    await authService.signInWithLinkedIn();
  } catch (error: any) {
    errorMessage.value = error.message || 'Sign-in failed. Please try again.';
    loading.value = false;
  }
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
