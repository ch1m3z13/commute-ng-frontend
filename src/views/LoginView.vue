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
            @click="handleLogin"
            :disabled="loading"
            class="group relative w-full flex items-center justify-center space-x-3 bg-white hover:bg-surface-container-low border border-outline-variant/20 px-6 py-4 rounded-xl transition-all duration-300 shadow-sm active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span v-if="loading" class="material-symbols-outlined text-xl animate-spin">progress_activity</span>
            <img v-else alt="Google Logo" class="w-6 h-6" src="https://www.google.com.tw/images/branding/googlelogo/1x/googlelogo_color_42x20dp.png" />
            <span class="text-on-surface font-semibold text-[15px] tracking-tight">{{ loading ? 'Signing in...' : 'Continue with Google' }}</span>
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
import { useRouter } from 'vue-router';
import { ref } from 'vue';

const router = useRouter();
const loading = ref(false);
const errorMessage = ref('');

const handleLogin = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    // TODO: Implement Firebase Google OAuth
    // For now, simulate login and redirect to setup-identity
    setTimeout(() => {
      router.push('/setup-identity');
    }, 1000);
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
