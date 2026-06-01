<template>
  <ion-page>
    <AppPageHeader title="Verify Your Identity" />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-32 px-6 max-w-md mx-auto">

        <!-- Page heading -->
        <div class="mb-10 text-center">
          <h1 class="text-3xl font-headline font-extrabold text-neutral-900 tracking-tight mb-3">
            Verify Your Identity
          </h1>
          <p class="text-neutral-600 text-sm max-w-xs mx-auto leading-relaxed">
            Please complete the verification steps to access full features.
          </p>
        </div>

        <!-- Loading state -->
        <div v-if="loading" class="flex flex-col items-center py-12">
          <div class="relative w-20 h-20 mb-6">
            <div class="absolute inset-0 rounded-full border-4 border-neutral-200"></div>
            <div class="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin-slow"></div>
          </div>
          <p class="text-neutral-500 text-sm">Checking verification status...</p>
        </div>

        <!-- Error state -->
        <div v-else-if="error" role="alert" class="error-banner">
          <span class="material-symbols-rounded" style="font-size:18px; flex-shrink:0;">error</span>
          <div>
            <p class="font-semibold mb-1">Verification Failed</p>
            <p class="text-sm opacity-80">{{ error }}</p>
          </div>
          <button type="button" @click="fetchVerificationStatus" class="ml-auto shrink-0 text-sm font-semibold underline">Retry</button>
        </div>

        <!-- VERIFIED: redirect handled BEFORE render — no flash -->
        <div v-else-if="verificationStatus?.isVerified" class="text-center py-12 animate-fade-in-up">
          <div class="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span class="material-symbols-rounded text-primary" style="font-size:48px; font-variation-settings: 'opsz' 48, 'wght' 600, 'FILL' 1;">verified</span>
          </div>
          <h3 class="text-2xl font-headline font-bold text-neutral-900 mb-2">Identity Verified</h3>
          <p class="text-neutral-600 text-sm max-w-xs mx-auto leading-relaxed">
            Your identity has been successfully verified. You can now access all features.
          </p>
          <button
            @click="router.push('/home')"
            class="btn-primary mt-8"
          >
            Continue to Home
            <span class="material-symbols-rounded" style="font-size:18px;">arrow_forward</span>
          </button>
        </div>

        <!-- PENDING -->
        <div v-else class="text-center py-12 animate-fade-in-up">
          <!-- Animated clock icon -->
          <div class="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span class="material-symbols-rounded text-neutral-400" style="font-size:40px;">hourglass_top</span>
          </div>
          <h3 class="text-2xl font-headline font-bold text-neutral-900 mb-2">Verification In Progress</h3>
          <p class="text-neutral-600 text-sm max-w-xs mx-auto leading-relaxed mb-8">
            Your verification is currently being processed. Please check back soon.
          </p>
          <button
            @click="router.push('/verification-progress')"
            class="btn-secondary"
          >
            <span class="material-symbols-rounded" style="font-size:18px;">list_alt</span>
            View Progress
          </button>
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
const error = ref('');

const fetchVerificationStatus = async () => {
  error.value = '';
  loading.value = true;
  try {
    const data = await api.get<VerificationStatus>('/api/verification/status');
    // GUARD: redirect BEFORE setting status to prevent flash
    if (data.isVerified) {
      router.replace('/home');
      return;
    }
    verificationStatus.value = data;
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

/* Error banner */
.error-banner {
  background: #FEE2E2;
  border: 1px solid #FECACA;
  border-radius: var(--radius-md);
  padding: 14px 16px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.875rem;
  color: var(--color-error);
}

/* Buttons */
.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: var(--green-600);
  color: #fff;
  border: none;
  border-radius: var(--radius-md);
  padding: 14px 28px;
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 0.9375rem;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(22,163,74,0.25);
  transition: background 0.15s, transform 0.1s, box-shadow 0.15s;
}

.btn-primary:hover { background: var(--green-700); box-shadow: 0 4px 16px rgba(22,163,74,0.3); }
.btn-primary:active { transform: scale(0.97); }
.btn-primary:focus-visible { box-shadow: var(--shadow-glow); outline: none; }

.btn-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: transparent;
  color: var(--neutral-800);
  border: 1.5px solid var(--neutral-300);
  border-radius: var(--radius-md);
  padding: 14px 28px;
  font-family: var(--font-body);
  font-weight: 600;
  font-size: 0.9375rem;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
}

.btn-secondary:hover { background: var(--neutral-100); }
.btn-secondary:focus-visible { box-shadow: var(--shadow-glow); outline: none; }

/* Spinner */
@keyframes spinSlow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.animate-spin-slow { animation: spinSlow 1.5s linear infinite; }

/* Fade in up */
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
}
.animate-fade-in-up { animation: fadeInUp 0.3s ease-out both; }
</style>
