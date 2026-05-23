<template>
  <ion-page>
    <AppPageHeader title="Verify Your Identity" />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-32 px-6 max-w-2xl mx-auto">
        <div class="mb-10 text-center">
          <h1 class="text-4xl font-headline font-extrabold tracking-tight text-on-surface mb-3">
            Verify Your Identity
          </h1>
          <p class="text-on-surface-variant font-body text-base">
            Please complete the verification steps to access full features.
          </p>
        </div>

        <div v-if="loading" class="text-center py-20">
          <span class="material-symbols-outlined text-4xl text-primary animate-spin">progress_activity</span>
        </div>
        <div v-else-if="error" class="text-center py-20">
          <div class="w-20 h-20 bg-error-container rounded-full flex items-center justify-center mx-auto mb-6">
            <span class="material-symbols-outlined text-4xl text-on-error-container">error</span>
          </div>
          <h3 class="text-xl font-headline font-bold text-on-surface mb-2">Verification Failed</h3>
          <p class="text-on-surface-variant text-sm max-w-xs mx-auto mb-6">{{ error }}</p>
          <button @click="fetchVerificationStatus" class="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all">
            Retry Verification
          </button>
        </div>
        <div v-else-if="verificationStatus">
          <div v-if="verificationStatus.isVerified" class="text-center py-20">
            <div class="w-20 h-20 bg-primary-container rounded-full flex items-center justify-center mx-auto mb-6">
              <span class="material-symbols-outlined text-5xl text-primary" style="font-variation-settings: 'FILL' 1;">verified</span>
            </div>
            <h3 class="text-2xl font-headline font-bold text-primary mb-2">Identity Verified</h3>
            <p class="text-on-surface-variant text-base max-w-xs mx-auto">
              Your identity has been successfully verified. You can now access all features.
            </p>
            <button @click="router.push('/home')" class="mt-8 px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all">
              Continue to Home
            </button>
          </div>
          <div v-else class="text-center py-10">
            <h3 class="text-2xl font-headline font-bold text-on-surface mb-4">Verification In Progress</h3>
            <p class="text-on-surface-variant text-base mb-6">Your verification is currently being processed. Please check back soon.</p>
            <button @click="router.push('/verification-progress')" class="px-6 py-3 bg-primary text-white rounded-xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all">
              View Progress
            </button>
          </div>
        </div>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';
import { api, ApiClientError } from '../lib/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';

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
