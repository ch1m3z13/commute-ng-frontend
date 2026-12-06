<template>
  <ion-page>
    <AppPageHeader
      title="CommuteNG"
      eyebrow="Verification"
      :show-back="true"
    >
      <template #right>
        <NotificationBell />
      </template>
    </AppPageHeader>

    <ion-content class="ion-padding">
      <main class="pt-20 pb-12 px-6 max-w-md mx-auto">
        <!-- Page heading -->
        <div class="mb-8 text-center">
          <h1 class="text-2xl font-headline font-extrabold text-neutral-900 tracking-tight mb-2">
            Verification Progress
          </h1>
          <p class="text-neutral-600 text-sm leading-relaxed">
            Track your identity verification steps.
          </p>
        </div>

        <LoadingState
          :loading="loading"
          :error="error"
          error-title="Could not fetch status"
          @retry="fetchVerificationStatus"
        >
          <div
            v-if="status"
            class="space-y-5"
          >
            <!-- Tier status card -->
            <div class="card p-5">
              <div class="flex items-center justify-between mb-4">
                <h3 class="font-headline font-bold text-neutral-900 text-base">
                  Verification Level
                </h3>
                <span
                  class="tier-badge"
                  :class="`tier-${status.tier}`"
                >{{ tierLabel(status.tier) }}</span>
              </div>

              <!-- Tier description -->
              <p class="text-sm text-neutral-600 leading-relaxed mb-4">
                {{ tierDescription(status.tier) }}
              </p>

              <!-- Tier reached checkmarks -->
              <div class="flex items-center gap-2">
                <span
                  v-for="t in ['basic', 'full']"
                  :key="t"
                  class="tier-pip"
                  :class="{
                    'tier-pip--reached': tierReached(t as Tier),
                    'tier-pip--current': t === status.tier,
                  }"
                />
                <span class="text-xs text-neutral-500 ml-1">{{ tierProgressLabel(status.tier) }}</span>
              </div>
            </div>

            <!-- Steps card -->
            <div class="card p-5">
              <h3 class="text-sm font-semibold text-neutral-700 mb-4 uppercase tracking-wide">
                Steps
              </h3>

              <!-- Email step -->
              <div
                class="step-item"
                :class="{ 'step-item--done': status.emailVerified }"
              >
                <div class="step-icon">
                  <span
                    v-if="status.emailVerified"
                    class="material-symbols-rounded text-primary"
                    style="font-size:18px;"
                  >check_circle</span>
                  <span
                    v-else-if="status.emailVerified === false && pendingStep === 'email'"
                    class="material-symbols-rounded text-warning-strong animate-pulse"
                    style="font-size:18px;"
                  >radio_button_checked</span>
                  <span
                    v-else
                    class="material-symbols-rounded text-neutral-400"
                    style="font-size:18px;"
                  >mail</span>
                </div>
                <div class="step-body">
                  <p
                    class="font-semibold text-sm"
                    :class="status.emailVerified ? 'text-neutral-900' : 'text-neutral-700'"
                  >
                    Email Verification
                  </p>
                  <p class="text-xs text-neutral-500 mt-0.5">
                    <span v-if="status.emailVerified">Confirmed — your email is verified</span>
                    <span v-else>Confirm your email address via OTP</span>
                  </p>
                </div>
                <span
                  v-if="status.emailVerified"
                  class="badge-status badge-done"
                >Done</span>
                <span
                  v-else
                  class="badge-status badge-todo"
                >To do</span>
              </div>

              <!-- ID Card step -->
              <div
                class="step-item"
                :class="{ 'step-item--done': status.idCardVerified }"
              >
                <div class="step-icon">
                  <span
                    v-if="status.idCardVerified"
                    class="material-symbols-rounded text-primary"
                    style="font-size:18px;"
                  >check_circle</span>
                  <span
                    v-else-if="status.idCardStatus === 'pending_review'"
                    class="material-symbols-rounded text-warning-strong"
                    style="font-size:18px;"
                  >hourglass_top</span>
                  <span
                    v-else-if="status.idCardStatus === 'rejected'"
                    class="material-symbols-rounded text-error-strong"
                    style="font-size:18px;"
                  >cancel</span>
                  <span
                    v-else
                    class="material-symbols-rounded text-neutral-400"
                    style="font-size:18px;"
                  >badge</span>
                </div>
                <div class="step-body">
                  <p
                    class="font-semibold text-sm"
                    :class="status.idCardVerified ? 'text-neutral-900' : 'text-neutral-700'"
                  >
                    Government ID Review
                  </p>
                  <p class="text-xs text-neutral-500 mt-0.5">
                    <span v-if="status.idCardVerified">Approved — full verification complete</span>
                    <span v-else-if="status.idCardStatus === 'pending_review'">Under review — usually &lt; 24 hrs</span>
                    <span v-else-if="status.idCardStatus === 'rejected'">Rejected — {{ status.rejectionReason || 'submit a clearer image' }}</span>
                    <span v-else>Upload your ID for admin review</span>
                  </p>
                </div>
                <span
                  v-if="status.idCardVerified"
                  class="badge-status badge-done"
                >Done</span>
                <span
                  v-else-if="status.idCardStatus === 'pending_review'"
                  class="badge-status badge-pending"
                >Pending</span>
                <span
                  v-else-if="status.idCardStatus === 'rejected'"
                  class="badge-status badge-rejected"
                >Rejected</span>
                <span
                  v-else
                  class="badge-status badge-todo"
                >To do</span>
              </div>

              <!-- Profile Photo step -->
              <div
                class="step-item"
                :class="{ 'step-item--done': status.photoVerified }"
              >
                <div class="step-icon">
                  <span
                    v-if="status.photoVerified"
                    class="material-symbols-rounded text-primary"
                    style="font-size:18px;"
                  >check_circle</span>
                  <span
                    v-else-if="status.photoStatus === 'pending_review'"
                    class="material-symbols-rounded text-warning-strong"
                    style="font-size:18px;"
                  >hourglass_top</span>
                  <span
                    v-else-if="status.photoStatus === 'rejected'"
                    class="material-symbols-rounded text-error-strong"
                    style="font-size:18px;"
                  >cancel</span>
                  <span
                    v-else
                    class="material-symbols-rounded text-neutral-400"
                    style="font-size:18px;"
                  >face</span>
                </div>
                <div class="step-body">
                  <p
                    class="font-semibold text-sm"
                    :class="status.photoVerified ? 'text-neutral-900' : 'text-neutral-700'"
                  >
                    Profile Photo Review
                  </p>
                  <p class="text-xs text-neutral-500 mt-0.5">
                    <span v-if="status.photoVerified">Approved — my face matches my ID</span>
                    <span v-else-if="status.photoStatus === 'pending_review'">Under review — usually &lt; 24 hrs</span>
                    <span v-else-if="status.photoStatus === 'rejected'">Rejected — add a clear headshot of your face</span>
                    <span v-else>Add a clear headshot for your profile</span>
                  </p>
                </div>
                <span
                  v-if="status.photoVerified"
                  class="badge-status badge-done"
                >Done</span>
                <span
                  v-else-if="status.photoStatus === 'pending_review'"
                  class="badge-status badge-pending"
                >Pending</span>
                <span
                  v-else-if="status.photoStatus === 'rejected'"
                  class="badge-status badge-rejected"
                >Rejected</span>
                <span
                  v-else
                  class="badge-status badge-todo"
                >To do</span>
              </div>
            </div>

            <!-- Action card -->
            <div
              v-if="(status.idCardStatus !== 'pending_review' && !status.idCardVerified) || (status.photoStatus !== 'pending_review' && !status.photoVerified)"
              class="card p-5"
            >
              <h3 class="font-headline font-bold text-neutral-900 text-base mb-2">
                Continue Verification
              </h3>
              <p class="text-sm text-neutral-600 leading-relaxed mb-4">
                Complete the remaining steps to unlock all platform features.
              </p>
              <button
                class="btn-primary w-full"
                style="height:48px;"
                @click="router.push('/setup-identity')"
              >
                {{ nextActionLabel }}
                <span
                  class="material-symbols-rounded"
                  style="font-size:18px;"
                >arrow_forward</span>
              </button>
            </div>

            <!-- Rejected card -->
            <div
              v-if="status.idCardStatus === 'rejected'"
              class="rejection-card"
            >
              <div class="flex items-start gap-3">
                <span
                  class="material-symbols-rounded text-error-strong shrink-0"
                  style="font-size:20px;"
                >info</span>
                <div>
                  <p class="font-semibold text-sm text-error-strong mb-1">
                    Verification Rejected
                  </p>
                  <p class="text-xs text-error-strong">
                    {{ status.rejectionReason || 'Your ID could not be verified. Please upload a clearer image.' }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </LoadingState>
      </main>

      <AppBottomNav />
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref, computed, onMounted } from 'vue';
import { api, ApiClientError } from '../lib/api';
import type { VerificationStatus, VerificationTier } from '../types/api';
import AppBottomNav from '../components/AppBottomNav.vue';
import AppPageHeader from '../components/AppPageHeader.vue';
import LoadingState from '../components/LoadingState.vue';
import NotificationBell from '../components/NotificationBell.vue';
import { cacheVerificationStatus } from '../router/index';

type Tier = VerificationTier;

const router = useRouter();
const status = ref<VerificationStatus | null>(null);
const loading = ref(true);
const error = ref('');

const tierOrder: Tier[] = ['basic', 'full'];

const tierLabel = (tier: Tier): string => {
  const labels: Record<Tier, string> = { basic: 'Basic', full: 'Full' };
  return labels[tier] ?? 'Basic';
};

const tierDescription = (tier: Tier): string => {
  const descriptions: Record<Tier, string> = {
    basic: 'You can browse rides. Upload a government ID for full access to all features.',
    full: 'You have full access to all platform features.',
  };
  return descriptions[tier] ?? descriptions.basic;
};

const tierProgressLabel = (tier: Tier): string => {
  const idx = tierOrder.indexOf(tier);
  return `${idx + 1} / ${tierOrder.length} levels reached`;
};

const tierReached = (tier: Tier): boolean => {
  return tierOrder.indexOf(tier) <= tierOrder.indexOf(status.value?.tier ?? 'basic');
};

const pendingStep = computed<string>(() => {
  if (!status.value) return 'email';
  if (!status.value.emailVerified) return 'email';
  if (!status.value.idCardVerified) return 'idCard';
  if (!status.value.photoVerified) return 'photo';
  return 'done';
});

const nextActionLabel = computed<string>(() => {
  if (!status.value) return 'Start Verification';
  if (!status.value.emailVerified) return 'Verify Email';
  if (!status.value.idCardVerified) return 'Upload Government ID';
  if (!status.value.photoVerified) return 'Add Profile Photo';
  return 'View Progress';
});

const fetchVerificationStatus = async (): Promise<void> => {
  error.value = '';
  loading.value = true;
  try {
    const data = await api.getVerificationStatus();
    status.value = data;
    cacheVerificationStatus(data as unknown as Record<string, unknown>);
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      if (err.statusCode === 401) {
        error.value = 'Your session has expired. Please sign in again.';
      } else if (err.statusCode >= 500) {
        error.value = 'Service is temporarily unavailable. Please try again.';
      } else {
        error.value = 'Failed to fetch verification status.';
      }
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

/* Tier badge */
.tier-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 12px;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.tier-basic { background: var(--neutral-200); color: var(--neutral-700); }
.tier-full { background: var(--gold-100); color: var(--gold-600); }

/* Tier pips */
.tier-pip {
  width: 32px;
  height: 4px;
  border-radius: 9999px;
  background: var(--neutral-200);
  transition: background 0.2s;
}
.tier-pip--reached { background: var(--green-600); }
.tier-pip--current { background: var(--green-600); }

/* Step item */
.step-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--neutral-100);
}
.step-item:last-child { border-bottom: none; padding-bottom: 0; }
.step-item--done { opacity: 0.7; }
.step-icon { flex-shrink: 0; }
.step-body { flex: 1; min-width: 0; }

/* Status badges */
.badge-status {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  flex-shrink: 0;
}
.badge-done { background: var(--green-100); color: var(--green-700); }
.badge-pending { background: var(--gold-100); color: var(--gold-600); }
.badge-rejected { background: #FEE2E2; color: var(--color-error); }
.badge-todo { background: var(--neutral-200); color: var(--neutral-700); }

/* Rejection card */
.rejection-card {
  background: #FEF2F2;
  border: 1px solid #FECACA;
  border-radius: var(--radius-md);
  padding: 12px 14px;
}

/* Pulse animation */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
.animate-pulse { animation: pulse 2s ease-in-out infinite; }

/* Primary button */
.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  height: 48px;
  background: var(--green-600);
  color: #fff;
  border: none;
  border-radius: var(--radius-md);
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 0.9375rem;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(22,163,74,0.25);
  transition: background 0.15s, transform 0.1s, box-shadow 0.15s;
}
.btn-primary:hover { background: var(--green-700); }
.btn-primary:active { transform: scale(0.97); }
.btn-primary:focus-visible { box-shadow: var(--shadow-glow); outline: none; }
</style>