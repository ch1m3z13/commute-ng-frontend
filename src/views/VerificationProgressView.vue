<template>
  <ion-page>
    <header class="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md shadow-sm shadow-black/5 flex justify-between items-center px-6 h-16">
      <div class="flex items-center gap-3">
        <button @click="router.back()" class="p-2 -ml-2 rounded-xl hover:bg-stone-100/50 transition-colors active:scale-95 duration-200">
          <span class="material-symbols-outlined text-primary">arrow_back</span>
        </button>
        <span class="text-xl font-extrabold tracking-tighter text-primary font-headline">CommuteNG</span>
      </div>
    </header>

    <ion-content class="ion-padding">
      <main class="pt-20 pb-12 px-6 max-w-2xl mx-auto">
        <div class="mb-10 text-center">
          <h1 class="text-4xl font-headline font-extrabold tracking-tight text-on-surface mb-3">
            Verification Progress
          </h1>
          <p class="text-on-surface-variant font-body text-base">
            Track the status of your identity verification.
          </p>
        </div>

        <div v-if="loading" class="text-center py-20">
          <span class="material-symbols-outlined text-4xl text-primary animate-spin">progress_activity</span>
        </div>
        <div v-else-if="error" class="text-center py-20">
          <div class="w-20 h-20 bg-error-container rounded-full flex items-center justify-center mx-auto mb-6">
            <span class="material-symbols-outlined text-4xl text-on-error-container">error</span>
          </div>
          <h3 class="text-xl font-headline font-bold text-on-surface mb-2">Could not fetch status</h3>
          <p class="text-on-surface-variant text-sm max-w-xs mx-auto mb-6">{{ error }}</p>
          <button @click="fetchVerificationStatus" class="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all">
            Retry
          </button>
        </div>
        <div v-else-if="verificationStatus" class="space-y-8">
          <div class="bg-surface-container-low rounded-xl p-6 shadow-sm">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-bold text-on-surface">Verification Status</h3>
              <span v-if="verificationStatus.isVerified" class="text-primary font-bold flex items-center gap-1">
                <span class="material-symbols-outlined text-lg" style="font-variation-settings: 'FILL' 1;">verified</span> Verified
              </span>
              <span v-else class="text-on-surface-variant font-medium">In Progress</span>
            </div>

            <div v-if="!verificationStatus.isVerified" class="flex flex-col gap-4">
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-primary">description</span>
                <div class="flex-1">
                  <p class="font-medium text-on-surface">Document Submission</p>
                  <p class="text-xs text-on-surface-variant">Awaiting your documents.</p>
                </div>
                <span class="text-primary font-bold">Pending</span>
              </div>
              <div class="flex items-center gap-3">
                <span class="material-symbols-outlined text-primary">account_balance_wallet</span>
                <div class="flex-1">
                  <p class="font-medium text-on-surface">Background Check</p>
                  <p class="text-xs text-on-surface-variant">May take up to 24 hours.</p>
                </div>
                <span class="text-on-surface-variant font-medium">In Progress</span>
              </div>
            </div>
          </div>

          <div class="bg-surface-container-low rounded-xl p-6 shadow-sm">
            <h3 class="text-lg font-bold text-on-surface mb-4">Next Steps</h3>
            <p class="text-on-surface-variant text-sm">Once your documents are reviewed and the background check is complete, your account will be fully activated.</p>
          </div>
        </div>
      </main>

      <nav class="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-6 pt-3 bg-white/80 backdrop-blur-xl z-50 rounded-t-2xl shadow-[0_-4px_24px_rgba(0,0,0,0.06)]">
        <a @click.prevent="router.push('/home')" class="flex flex-col items-center justify-center text-stone-400 px-3 py-1 hover:text-primary transition-all" href="#">
          <span class="material-symbols-outlined">home</span>
          <span class="font-body text-[11px] font-medium tracking-wide">Home</span>
        </a>
        <a @click.prevent="router.push('/find-ride')" class="flex flex-col items-center justify-center text-stone-400 px-3 py-1 hover:text-primary transition-all" href="#">
          <span class="material-symbols-outlined">search</span>
          <span class="font-body text-[11px] font-medium tracking-wide">Find Ride</span>
        </a>
        <a @click.prevent="router.push('/offer-ride')" class="flex flex-col items-center justify-center text-stone-400 px-3 py-1 hover:text-primary transition-all" href="#">
          <span class="material-symbols-outlined">directions_car</span>
          <span class="font-body text-[11px] font-medium tracking-wide">Offer Ride</span>
        </a>
        <a @click.prevent="router.push('/account')" class="flex flex-col items-center justify-center text-stone-400 px-3 py-1 hover:text-primary transition-all" href="#">
          <span class="material-symbols-outlined">person</span>
          <span class="font-body text-[11px] font-medium tracking-wide">Profile</span>
        </a>
      </nav>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';
import { api, ApiClientError } from '../lib/api';

interface VerificationStatus {
  isVerified: boolean;
}

const router = useRouter();
const verificationStatus = ref<VerificationStatus | null>(null);
const loading = ref(true);
const error = ref<string | null>(null);

const fetchVerificationStatus = async () => {
  error.value = null;
  loading.value = true;
  try {
    const data = await api.get<VerificationStatus>('/api/verification/status');
    verificationStatus.value = data;

    if (data.isVerified) {
      router.push('/home');
    }
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      error.value = err.statusCode >= 500
        ? 'Service is temporarily unavailable. Please try again.'
        : 'Failed to fetch verification status.';
    } else {
      error.value = 'Failed to fetch verification status.';
    }
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchVerificationStatus();
});
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
