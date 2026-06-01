<template>
  <ion-page>
    <AppPageHeader
      title="CommuteNG"
      eyebrow="Verification"
      :showBack="true"
    />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-12 px-6 max-w-md mx-auto">

        <!-- Page heading -->
        <div class="mb-8 text-center">
          <h1 class="text-3xl font-headline font-extrabold text-neutral-900 tracking-tight mb-3">
            Verification Progress
          </h1>
          <p class="text-neutral-600 text-sm max-w-xs mx-auto leading-relaxed">
            Track the status of your identity verification.
          </p>
        </div>

        <!-- Loading/error/content from LoadingState -->
        <LoadingState
          :loading="loading"
          :error="error"
          error-title="Could not fetch status"
          @retry="fetchVerificationStatus"
        >
          <div v-if="verificationStatus" class="space-y-5">

            <!-- Status card -->
            <div class="card p-6">
              <div class="flex items-center justify-between mb-4">
                <h3 class="font-headline font-bold text-neutral-900 text-base">Verification Status</h3>
                <span v-if="verificationStatus.isVerified" class="badge badge-verified">
                  <span class="material-symbols-rounded" style="font-size:10px;">verified</span>
                  Verified
                </span>
                <span v-else class="badge badge-pending">In Progress</span>
              </div>

              <!-- Steps (only show if not yet verified) -->
              <div v-if="!verificationStatus.isVerified" class="space-y-4 mt-5">
                <div class="step-item">
                  <div class="step-icon bg-green-50 text-primary">
                    <span class="material-symbols-rounded" style="font-size:18px;">description</span>
                  </div>
                  <div class="step-body">
                    <p class="font-semibold text-neutral-900 text-sm">Document Submission</p>
                    <p class="text-xs text-neutral-500 mt-0.5">Awaiting your documents.</p>
                  </div>
                  <span class="badge badge-pending shrink-0">Pending</span>
                </div>

                <div class="step-item">
                  <div class="step-icon bg-amber-50 text-amber-600">
                    <span class="material-symbols-rounded" style="font-size:18px;">manage_accounts</span>
                  </div>
                  <div class="step-body">
                    <p class="font-semibold text-neutral-900 text-sm">Background Check</p>
                    <p class="text-xs text-neutral-500 mt-0.5">May take up to 24 hours.</p>
                  </div>
                  <span class="badge badge-pending shrink-0">In Progress</span>
                </div>
              </div>
            </div>

            <!-- Next steps card -->
            <div class="card p-6">
              <h3 class="font-headline font-bold text-neutral-900 text-base mb-3">Next Steps</h3>
              <p class="text-sm text-neutral-600 leading-relaxed">
                Once your documents are reviewed and the background check is complete, your account will be fully activated.
              </p>
            </div>
          </div>
        </LoadingState>

      </main>

      <!-- Use the shared nav component — no more duplicate markup -->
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
import LoadingState from '../components/LoadingState.vue';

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
ion-content { --background: transparent; }

/* Card */
.card {
  background: var(--surface-card);
  border: 1px solid var(--neutral-200);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

/* Badge */
.badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 0.6875rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.badge-verified { background: var(--gold-100); color: var(--gold-600); }
.badge-pending  { background: var(--neutral-200); color: var(--neutral-700); }

/* Step item */
.step-item {
  display: flex;
  align-items: center;
  gap: 14px;
}

.step-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.step-body {
  flex: 1;
  min-width: 0;
}
</style>
