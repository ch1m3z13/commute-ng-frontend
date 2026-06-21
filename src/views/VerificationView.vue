<template>
  <ion-page>
    <AppPageHeader title="Verify Your Identity" />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-32 px-6 max-w-md mx-auto">
        <!-- Loading state -->
        <div
          v-if="loading"
          class="flex flex-col items-center py-12"
        >
          <div class="relative w-20 h-20 mb-6">
            <div class="absolute inset-0 rounded-full border-4 border-neutral-200" />
            <div class="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin-slow" />
          </div>
          <p class="text-neutral-500 text-sm">
            Checking verification status...
          </p>
        </div>

        <!-- Error state -->
        <div
          v-else-if="error"
          role="alert"
          class="error-banner"
        >
          <span
            class="material-symbols-rounded"
            style="font-size:18px; flex-shrink:0;"
          >error</span>
          <div>
            <p class="font-semibold mb-1">
              Verification Failed
            </p>
            <p class="text-sm opacity-80">
              {{ error }}
            </p>
          </div>
          <button
            type="button"
            class="ml-auto shrink-0 text-sm font-semibold underline"
            @click="fetchVerificationStatus"
          >
            Retry
          </button>
        </div>

        <!-- VERIFIED (full tier) -->
        <div
          v-else-if="status?.idCardVerified"
          class="text-center py-8 animate-fade-in-up"
        >
          <div class="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span
              class="material-symbols-rounded text-primary"
              style="font-size:48px; font-variation-settings:'opsz'48,'wght'600,'FILL'1;"
            >verified</span>
          </div>
          <div class="badge-full mb-4">
            Full Verification
          </div>
          <h3 class="text-2xl font-headline font-bold text-neutral-900 mb-2">
            Identity Verified
          </h3>
          <p class="text-neutral-600 text-sm max-w-xs mx-auto leading-relaxed mb-8">
            Your identity has been fully verified. You have access to all features.
          </p>
          <button
            class="btn-primary mt-4"
            @click="router.push('/home')"
          >
            Continue to Home
            <span
              class="material-symbols-rounded"
              style="font-size:18px;"
            >arrow_forward</span>
          </button>
        </div>

        <!-- REJECTED -->
        <div
          v-else-if="status?.verificationStatus === 'rejected'"
          class="animate-fade-in-up"
        >
          <div class="rejection-banner mb-6">
            <span
              class="material-symbols-rounded"
              style="font-size:20px; flex-shrink:0;"
            >cancel</span>
            <div>
              <p class="font-semibold mb-1">
                Verification Rejected
              </p>
              <p class="text-sm">
                {{ status.rejectionReason || 'Your documents could not be verified. Please try again.' }}
              </p>
            </div>
          </div>
          <div class="completed-steps mb-8">
            <h3 class="text-sm font-semibold text-neutral-700 mb-3 uppercase tracking-wide">
              Completed Steps
            </h3>
            <div class="step-check">
              <span
                class="material-symbols-rounded text-primary"
                style="font-size:16px;"
              >check_circle</span>
              <span>Email verified</span>
            </div>
            <div
              v-if="status.ninVerified"
              class="step-check"
            >
              <span
                class="material-symbols-rounded text-primary"
                style="font-size:16px;"
              >check_circle</span>
              <span>NIN validated</span>
            </div>
          </div>
          <button
            class="btn-primary w-full"
            style="height:52px;"
            @click="router.push('/setup-identity')"
          >
            Try Again
            <span
              class="material-symbols-rounded"
              style="font-size:18px;"
            >refresh</span>
          </button>
        </div>

        <!-- PENDING REVIEW -->
        <div
          v-else-if="status?.idCardStatus === 'pending_review'"
          class="text-center py-8 animate-fade-in-up"
        >
          <div class="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <span
              class="material-symbols-rounded text-amber-500"
              style="font-size:40px;"
            >hourglass_top</span>
          </div>
          <div class="badge-pending mb-4">
            Under Review
          </div>
          <h3 class="text-2xl font-headline font-bold text-neutral-900 mb-2">
            ID Card Pending
          </h3>
          <p class="text-neutral-600 text-sm max-w-xs mx-auto leading-relaxed mb-8">
            Your ID card is being reviewed by our team. This usually takes less than 24 hours.
          </p>
          <button
            class="btn-secondary"
            @click="router.push('/verification-progress')"
          >
            <span
              class="material-symbols-rounded"
              style="font-size:18px;"
            >list_alt</span>
            View Progress
          </button>
        </div>

        <!-- IN PROGRESS — show tier and pending steps -->
        <div
          v-else
          class="animate-fade-in-up"
        >
          <!-- Tier badge -->
          <div class="text-center mb-8">
            <div
              class="tier-badge mb-3"
              :class="`tier-${status?.tier ?? 'basic'}`"
            >
              {{ tierLabel(status?.tier ?? 'basic') }}
            </div>
            <h2 class="text-2xl font-headline font-bold text-neutral-900 mb-2">
              Verification In Progress
            </h2>
            <p class="text-neutral-600 text-sm leading-relaxed">
              Complete the remaining steps to unlock all features.
            </p>
          </div>

          <!-- Steps checklist -->
          <div class="card p-5 mb-5">
            <h3 class="text-sm font-semibold text-neutral-700 mb-4 uppercase tracking-wide">
              Your Steps
            </h3>

            <!-- Email -->
            <div
              class="checklist-item"
              :class="{ 'checklist-item--done': status?.emailVerified }"
            >
              <div class="checklist-icon">
                <span
                  v-if="status?.emailVerified"
                  class="material-symbols-rounded text-primary"
                  style="font-size:18px;"
                >check_circle</span>
                <span
                  v-else
                  class="material-symbols-rounded text-neutral-400"
                  style="font-size:18px;"
                >radio_button_unchecked</span>
              </div>
              <div class="checklist-body">
                <p
                  class="text-sm font-medium"
                  :class="status?.emailVerified ? 'text-neutral-900' : 'text-neutral-700'"
                >
                  Email Verification
                </p>
                <p class="text-xs text-neutral-500">
                  {{ status?.emailVerified ? 'Your email address is confirmed' : 'Confirm your email address' }}
                </p>
              </div>
            </div>

            <!-- NIN -->
            <div
              class="checklist-item"
              :class="{ 'checklist-item--done': status?.ninVerified }"
            >
              <div class="checklist-icon">
                <span
                  v-if="status?.ninVerified"
                  class="material-symbols-rounded text-primary"
                  style="font-size:18px;"
                >check_circle</span>
                <span
                  v-else
                  class="material-symbols-rounded text-neutral-400"
                  style="font-size:18px;"
                >radio_button_unchecked</span>
              </div>
              <div class="checklist-body">
                <p
                  class="text-sm font-medium"
                  :class="status?.ninVerified ? 'text-neutral-900' : 'text-neutral-700'"
                >
                  NIN Validation
                </p>
                <p class="text-xs text-neutral-500">
                  {{ status?.ninVerified ? 'Your NIN has been validated' : 'Submit your National Identity Number' }}
                </p>
              </div>
            </div>

            <!-- ID Card -->
            <div
              class="checklist-item"
              :class="{ 'checklist-item--done': status?.idCardVerified }"
            >
              <div class="checklist-icon">
                <span
                  v-if="status?.idCardVerified"
                  class="material-symbols-rounded text-primary"
                  style="font-size:18px;"
                >check_circle</span>
                <span
                  v-else
                  class="material-symbols-rounded text-neutral-400"
                  style="font-size:18px;"
                >radio_button_unchecked</span>
              </div>
              <div class="checklist-body">
                <p
                  class="text-sm font-medium"
                  :class="status?.idCardVerified ? 'text-neutral-900' : 'text-neutral-700'"
                >
                  ID Card Review
                </p>
                <p class="text-xs text-neutral-500">
                  {{ idCardPending(status) ? 'Awaiting admin review' : status?.idCardVerified ? 'Approved' : 'Submit government ID for review' }}
                </p>
              </div>
            </div>
          </div>

          <!-- Next action -->
          <button
            v-if="!status?.emailVerified"
            class="btn-primary w-full"
            style="height:52px;"
            @click="router.push('/setup-identity')"
          >
            Start Verification
            <span
              class="material-symbols-rounded"
              style="font-size:18px;"
            >arrow_forward</span>
          </button>
          <button
            v-else-if="!status?.ninVerified"
            class="btn-primary w-full"
            style="height:52px;"
            @click="router.push('/setup-identity')"
          >
            Continue Verification
            <span
              class="material-symbols-rounded"
              style="font-size:18px;"
            >arrow_forward</span>
          </button>
          <button
            v-else-if="status?.ninVerified && !status?.idCardVerified"
            class="btn-primary w-full"
            style="height:52px;"
            @click="router.push('/setup-identity')"
          >
            Upload ID Card
            <span
              class="material-symbols-rounded"
              style="font-size:18px;"
            >arrow_forward</span>
          </button>
          <button
            v-else
            class="btn-secondary w-full"
            style="height:52px;"
            @click="router.push('/verification-progress')"
          >
            <span
              class="material-symbols-rounded"
              style="font-size:18px;"
            >list_alt</span>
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
import type { VerificationStatus, VerificationTier } from '../types/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';
import { cacheVerificationStatus } from '../router/index';

const router = useRouter();
const status = ref<VerificationStatus | null>(null);
const loading = ref(true);
const error = ref('');

const tierLabel = (tier: VerificationTier): string => {
  const labels: Record<VerificationTier, string> = {
    basic: 'Basic',
    standard: 'Standard',
    full: 'Full',
  };
  return labels[tier] ?? 'Basic';
};

const idCardPending = (s: VerificationStatus | null): boolean =>
  s?.idCardStatus === 'pending_review';

const fetchVerificationStatus = async (): Promise<void> => {
  error.value = '';
  loading.value = true;
  try {
    const data = await api.getVerificationStatus();
    status.value = data;
    cacheVerificationStatus(data as unknown as Record<string, unknown>);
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

/* Badges */
.badge-full {
  display: inline-flex;
  align-items: center;
  padding: 4px 14px;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  background: var(--gold-100);
  color: var(--gold-600);
}
.badge-pending {
  display: inline-flex;
  align-items: center;
  padding: 4px 14px;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  background: var(--gold-100);
  color: var(--gold-600);
}

/* Tier badge */
.tier-badge {
  display: inline-flex;
  align-items: center;
  padding: 4px 14px;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.03em;
}
.tier-basic { background: var(--neutral-200); color: var(--neutral-700); }
.tier-standard { background: var(--green-50); color: var(--green-600); }
.tier-full { background: var(--gold-100); color: var(--gold-600); }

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

/* Rejection banner */
.rejection-banner {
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

/* Card */
.card {
  background: var(--surface-card);
  border: 1px solid var(--neutral-200);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}

/* Checklist */
.checklist-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px 0;
  border-bottom: 1px solid var(--neutral-100);
}
.checklist-item:last-child { border-bottom: none; padding-bottom: 0; }
.checklist-item--done { opacity: 0.75; }
.checklist-icon { flex-shrink: 0; margin-top: 1px; }
.checklist-body { flex: 1; min-width: 0; }

/* Completed step check */
.completed-steps .step-check {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;
  font-size: 0.875rem;
  color: var(--neutral-700);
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
.btn-secondary.w-full, .btn-primary.w-full { width: 100%; }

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