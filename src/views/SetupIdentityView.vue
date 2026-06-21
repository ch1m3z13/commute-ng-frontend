<template>
  <ion-page>
    <AppPageHeader
      title="CommuteNG"
      :eyebrow="`Step ${currentStep} of 3`"
      :show-back="true"
    />

    <ion-content class="ion-padding">
      <main class="pt-20 pb-12 px-6 max-w-md mx-auto">
        <!-- Step indicator -->
        <div class="step-track mb-10">
          <div
            v-for="n in 3"
            :key="n"
            class="step-dot-group"
          >
            <div
              class="step-dot"
              :class="{
                'step-dot--done': n < currentStep,
                'step-dot--active': n === currentStep,
              }"
            >
              <span
                v-if="n < currentStep"
                class="material-symbols-rounded"
                style="font-size:12px; font-variation-settings:'opsz'12,'wght'700,'FILL'1"
              >check</span>
              <span v-else>{{ n }}</span>
            </div>
            <div
              v-if="n < 3"
              class="step-line"
              :class="{ 'step-line--done': n < currentStep }"
            />
          </div>
        </div>

        <!-- Error -->
        <div
          v-if="errorMessage"
          role="alert"
          class="error-banner mb-6"
        >
          <span
            class="material-symbols-rounded"
            style="font-size:18px; flex-shrink:0;"
          >error</span>
          {{ errorMessage }}
        </div>

        <!-- ═══ STEP 1: NIN + Name ═══ -->
        <div
          v-if="currentStep === 1"
          class="animate-fade-in"
        >
          <div class="mb-8">
            <h2 class="text-2xl font-headline font-extrabold text-neutral-900 tracking-tight leading-tight mb-3">
              Verify your National Identity Number
            </h2>
            <p class="text-neutral-600 text-sm leading-relaxed">
              Your NIN is used to confirm your legal identity. It is encrypted and never stored in plain text.
            </p>
          </div>

          <form
            class="space-y-6"
            @submit.prevent="handleStep1Next"
          >
            <!-- Full Name -->
            <div class="field">
              <label
                for="fullName"
                class="field-label"
              >Legal Full Name <span aria-hidden="true">*</span></label>
              <input
                id="fullName"
                v-model="form.fullName"
                class="input"
                placeholder="e.g. Chinedu Okafor"
                type="text"
                required
                aria-required="true"
                minlength="2"
                autocomplete="name"
              >
            </div>

            <!-- NIN Card -->
            <div
              class="card"
              style="padding: 20px;"
            >
              <div class="flex items-start gap-3 mb-4">
                <div class="bg-green-50 p-2 rounded-lg shrink-0">
                  <span
                    class="material-symbols-rounded text-primary"
                    style="font-size:18px;"
                  >fingerprint</span>
                </div>
                <div>
                  <label
                    for="nin"
                    class="field-label mb-0.5 block"
                  >National Identity Number (NIN)</label>
                  <p class="text-xs text-neutral-500">
                    11-digit number on your NIN slip
                  </p>
                </div>
              </div>
              <input
                id="nin"
                v-model="form.nin"
                class="input input-mono"
                style="font-family: var(--font-mono); font-size: 1.25rem; letter-spacing: 0.3em; text-align: center; background: var(--neutral-100); border: 1.5px solid var(--neutral-300); padding: 0 16px; width: 100%;"
                maxlength="11"
                placeholder="•••• •••• •••"
                type="text"
                inputmode="numeric"
                pattern="[0-9]*"
                autocomplete="off"
                required
                aria-required="true"
                aria-describedby="nin-counter nin-helper"
                :aria-invalid="form.nin.length > 0 && form.nin.length !== 11 ? 'true' : undefined"
                @input="formatNin"
              >
              <div class="flex items-center justify-between mt-2">
                <p
                  id="nin-helper"
                  class="field-helper"
                >
                  <span
                    class="material-symbols-rounded"
                    style="font-size:13px;"
                  >lock</span>
                  Encrypted &amp; processed via NIMC
                </p>
                <span
                  id="nin-counter"
                  class="text-label"
                  :style="{ color: form.nin.length === 11 ? 'var(--green-600)' : 'var(--neutral-500)' }"
                >
                  {{ form.nin.length }} / 11
                </span>
              </div>
            </div>

            <button
              type="submit"
              :disabled="loading.step1"
              class="btn-primary w-full"
              style="height:56px;"
            >
              <span
                v-if="loading.step1"
                class="material-symbols-rounded animate-spin-slow"
                style="font-size:20px;"
              >progress_activity</span>
              <span>{{ loading.step1 ? 'Validating...' : 'Continue' }}</span>
              <span
                v-if="!loading.step1"
                class="material-symbols-rounded"
                style="font-size:20px;"
              >arrow_forward</span>
            </button>
          </form>
        </div>

        <!-- ═══ STEP 2: Email OTP ═══ -->
        <div
          v-else-if="currentStep === 2"
          class="animate-fade-in"
        >
          <div class="mb-8">
            <h2 class="text-2xl font-headline font-extrabold text-neutral-900 tracking-tight leading-tight mb-3">
              Verify your email address
            </h2>
            <p class="text-neutral-600 text-sm leading-relaxed">
              We'll send a 6-digit code to your registered email. This confirms you own the account.
            </p>
          </div>

          <!-- Email display + send OTP -->
          <div v-if="!otpSent">
            <div
              class="card p-5 mb-5"
              style="background: var(--neutral-50); border: 1px solid var(--neutral-200); border-radius: var(--radius-md);"
            >
              <div class="flex items-center gap-3">
                <span
                  class="material-symbols-rounded text-primary"
                  style="font-size:20px;"
                >mail</span>
                <div>
                  <p class="text-sm text-neutral-500">
                    Sending code to
                  </p>
                  <p class="text-sm font-semibold text-neutral-900">
                    {{ userEmail }}
                  </p>
                </div>
              </div>
            </div>
            <button
              type="button"
              :disabled="loading.sendOtp"
              class="btn-primary w-full"
              style="height:56px;"
              @click="handleSendOtp"
            >
              <span
                v-if="loading.sendOtp"
                class="material-symbols-rounded animate-spin-slow"
                style="font-size:20px;"
              >progress_activity</span>
              <span>{{ loading.sendOtp ? 'Sending...' : 'Send Code' }}</span>
            </button>
          </div>

          <!-- OTP verification phase -->
          <div v-else>
            <div
              class="card p-5 mb-5"
              style="background: var(--neutral-50); border: 1px solid var(--neutral-200); border-radius: var(--radius-md);"
            >
              <p class="text-sm text-neutral-600">
                Code sent to <span class="font-semibold text-neutral-900">{{ userEmail }}</span>
              </p>
            </div>

            <form
              class="space-y-5"
              @submit.prevent="handleVerifyOtp"
            >
              <div class="field">
                <label
                  for="otpCode"
                  class="field-label"
                >6-digit Code</label>
                <input
                  id="otpCode"
                  v-model="form.otpCode"
                  class="input input-mono"
                  style="font-family: var(--font-mono); font-size: 1.5rem; letter-spacing: 0.5em; text-align: center; background: var(--neutral-100); border: 1.5px solid var(--neutral-300);"
                  maxlength="6"
                  placeholder="• • • • • •"
                  type="text"
                  inputmode="numeric"
                  pattern="[0-9]*"
                  autocomplete="off"
                  required
                >
              </div>

              <!-- Dev-mode OTP reveal -->
              <div
                v-if="debugOtp"
                class="text-center text-xs text-neutral-400 font-mono"
              >
                Dev OTP: {{ debugOtp }}
              </div>

              <button
                type="submit"
                :disabled="loading.verifyOtp"
                class="btn-primary w-full"
                style="height:56px;"
              >
                <span
                  v-if="loading.verifyOtp"
                  class="material-symbols-rounded animate-spin-slow"
                  style="font-size:20px;"
                >progress_activity</span>
                <span>{{ loading.verifyOtp ? 'Verifying...' : 'Verify Email' }}</span>
              </button>

              <div class="text-center">
                <p class="text-xs text-neutral-400 mb-1">
                  Didn't receive it?
                </p>
                <button
                  type="button"
                  :disabled="resendCountdown > 0"
                  class="text-sm font-semibold text-primary disabled:text-neutral-400"
                  @click="handleResendOtp"
                >
                  {{ resendCountdown > 0 ? `Resend in ${resendCountdown}s` : 'Resend code' }}
                </button>
              </div>
            </form>
          </div>
        </div>

        <!-- ═══ STEP 3: ID Card ═══ -->
        <div
          v-else-if="currentStep === 3"
          class="animate-fade-in"
        >
          <div class="mb-8">
            <h2 class="text-2xl font-headline font-extrabold text-neutral-900 tracking-tight leading-tight mb-3">
              Upload your government ID
            </h2>
            <p class="text-neutral-600 text-sm leading-relaxed">
              A clear photo of your ID card is required for full account verification. Accepted: National ID, Voter's Card, Driver's Licence.
            </p>
          </div>

          <form
            class="space-y-5"
            @submit.prevent="handleStep3Submit"
          >
            <div class="field">
              <label
                for="idCardUrl"
                class="field-label"
              >ID Card Image URL</label>
              <input
                id="idCardUrl"
                v-model="form.idCardUrl"
                class="input"
                placeholder="https://"
                type="url"
                required
              >
              <p class="field-helper">
                Upload your ID image to a cloud service and paste the public URL here.
              </p>
            </div>

            <div
              v-if="form.idCardUrl"
              class="card"
              style="padding: 16px; background: var(--neutral-50); border: 1px solid var(--neutral-200); border-radius: var(--radius-md);"
            >
              <div class="flex items-center gap-3">
                <span
                  class="material-symbols-rounded text-neutral-500"
                  style="font-size:24px;"
                >image</span>
                <div>
                  <p
                    class="text-sm font-medium text-neutral-700 truncate"
                    style="max-width: 240px;"
                  >
                    {{ shortenUrl(form.idCardUrl) }}
                  </p>
                  <p class="text-xs text-neutral-400">
                    Ready for submission
                  </p>
                </div>
              </div>
            </div>

            <button
              type="submit"
              :disabled="loading.submitIdCard"
              class="btn-primary w-full"
              style="height:56px;"
            >
              <span
                v-if="loading.submitIdCard"
                class="material-symbols-rounded animate-spin-slow"
                style="font-size:20px;"
              >progress_activity</span>
              <span>{{ loading.submitIdCard ? 'Submitting...' : 'Submit for Review' }}</span>
            </button>
          </form>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref, reactive, onMounted, onUnmounted } from 'vue';
import AppPageHeader from '../components/AppPageHeader.vue';
import { api, ApiClientError } from '../lib/api';

const router = useRouter();

// ── Step management ──────────────────────────────────────────────────────────
const currentStep = ref(1);

// ── Form state ────────────────────────────────────────────────────────────────
const form = reactive({
  fullName: '',
  nin: '',
  otpCode: '',
  idCardUrl: '',
});

// ── Loading flags per step ────────────────────────────────────────────────────
const loading = reactive({
  step1: false,
  sendOtp: false,
  verifyOtp: false,
  submitIdCard: false,
});

// ── OTP phase state ───────────────────────────────────────────────────────────
const otpSent = ref(false);
const debugOtp = ref('');
let countdownTimer: ReturnType<typeof setInterval> | null = null;
const resendCountdown = ref(0);
const userEmail = ref('');

// ── Error ─────────────────────────────────────────────────────────────────────
const errorMessage = ref('');

function formatNin(): void {
  form.nin = form.nin.replace(/\D/g, '').slice(0, 11);
}

function shortenUrl(url: string): string {
  try {
    const u = new URL(url);
    return u.pathname.length > 30 ? u.pathname.slice(-30) : url;
  } catch {
    return url.length > 40 ? url.slice(-40) : url;
  }
}

function clearError(): void {
  errorMessage.value = '';
}

function setError(err: unknown): void {
  if (err instanceof ApiClientError) {
    errorMessage.value = err.statusCode >= 500
      ? 'Service is temporarily unavailable. Please try again.'
      : (err.message || 'Something went wrong.');
  } else {
    errorMessage.value = err instanceof Error ? err.message : 'Something went wrong.';
  }
}

// ── Countdown for resend ──────────────────────────────────────────────────────
function startCountdown(seconds: number): void {
  resendCountdown.value = seconds;
  if (countdownTimer) clearInterval(countdownTimer);
  countdownTimer = setInterval(() => {
    resendCountdown.value -= 1;
    if (resendCountdown.value <= 0) {
      clearInterval(countdownTimer!);
    }
  }, 1000);
}

onUnmounted(() => {
  if (countdownTimer) clearInterval(countdownTimer);
});

onMounted(async () => {
  try {
    const profile = await api.getMyProfile() as unknown as Record<string, unknown>;
    if (profile.email) {
      userEmail.value = String(profile.email);
    }
  } catch {
    // Email will be empty; user can still proceed
  }
});

// ── Step 1: Validate NIN ───────────────────────────────────────────────────────
async function handleStep1Next(): Promise<void> {
  if (!form.fullName.trim()) {
    errorMessage.value = 'Please enter your full name.';
    return;
  }
  if (form.nin.length !== 11) {
    errorMessage.value = 'NIN must be exactly 11 digits.';
    return;
  }

  clearError();
  loading.step1 = true;
  try {
    await api.validateNin(form.nin);
    if (form.fullName.trim()) {
      await api.updateMyProfile({ displayName: form.fullName.trim() });
    }
    currentStep.value = 2;
  } catch (err: unknown) {
    setError(err);
  } finally {
    loading.step1 = false;
  }
}

// ── Step 2a: Send OTP ─────────────────────────────────────────────────────────
async function handleSendOtp(): Promise<void> {
  clearError();
  loading.sendOtp = true;
  try {
    const result = await api.sendOtp();
    otpSent.value = true;
    if (result._debug_otp) debugOtp.value = result._debug_otp;
    startCountdown(120);
  } catch (err: unknown) {
    setError(err);
  } finally {
    loading.sendOtp = false;
  }
}

// ── Step 2b: Verify OTP ────────────────────────────────────────────────────────
async function handleVerifyOtp(): Promise<void> {
  if (form.otpCode.length !== 6) {
    errorMessage.value = 'Please enter the 6-digit code.';
    return;
  }

  clearError();
  loading.verifyOtp = true;
  try {
    await api.verifyOtp(form.otpCode);
    currentStep.value = 3;
  } catch (err: unknown) {
    setError(err);
    form.otpCode = '';
  } finally {
    loading.verifyOtp = false;
  }
}

// ── Step 2c: Resend OTP ────────────────────────────────────────────────────────
async function handleResendOtp(): Promise<void> {
  clearError();
  try {
    const result = await api.resendOtp();
    if (result._debug_otp) debugOtp.value = result._debug_otp;
    startCountdown(120);
  } catch (err: unknown) {
    setError(err);
  }
}

// ── Step 3: Submit ID Card ─────────────────────────────────────────────────────
async function handleStep3Submit(): Promise<void> {
  if (!form.idCardUrl.trim()) {
    errorMessage.value = 'Please enter your ID card image URL.';
    return;
  }
  try {
    new URL(form.idCardUrl);
  } catch {
    errorMessage.value = 'Please enter a valid URL (https://...).';
    return;
  }

  clearError();
  loading.submitIdCard = true;
  try {
    await api.submitIdCard(form.idCardUrl);
    router.push('/verification');
  } catch (err: unknown) {
    setError(err);
  } finally {
    loading.submitIdCard = false;
  }
}
</script>

<style scoped>
ion-content { --background: transparent; }

/* Step track */
.step-track {
  display: flex;
  align-items: center;
  gap: 0;
  justify-content: center;
}
.step-dot-group {
  display: flex;
  align-items: center;
}
.step-dot {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  border: 2px solid var(--neutral-300);
  color: var(--neutral-400);
  background: #fff;
  transition: all 0.2s;
  flex-shrink: 0;
}
.step-dot--done {
  background: var(--green-600);
  border-color: var(--green-600);
  color: #fff;
}
.step-dot--active {
  border-color: var(--green-600);
  color: var(--green-600);
  background: var(--green-50);
}
.step-line {
  width: 48px;
  height: 2px;
  background: var(--neutral-200);
  transition: background 0.2s;
}
.step-line--done {
  background: var(--green-600);
}

/* Field system */
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.field-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--neutral-700);
  letter-spacing: 0.01em;
}
.field-helper {
  font-size: 0.75rem;
  color: var(--neutral-500);
  display: flex;
  align-items: center;
  gap: 4px;
}
.input {
  height: 52px;
  background: var(--neutral-100);
  border: 1.5px solid var(--neutral-300);
  border-radius: var(--radius-sm);
  padding: 0 16px;
  font-family: var(--font-body);
  font-size: 0.9375rem;
  color: var(--neutral-900);
  transition: border-color 0.15s, box-shadow 0.15s;
  width: 100%;
}
.input::placeholder { color: var(--neutral-400); }
.input:hover { border-color: var(--neutral-400); }
.input:focus {
  background: #fff;
  border-color: var(--green-600);
  box-shadow: var(--shadow-glow);
  outline: none;
}
/* Monospace NIN/OTP */
.input-mono {
  font-family: var(--font-mono);
}
/* Phone prefix */
.input-phone-wrap {
  display: flex;
  align-items: stretch;
}
.input-phone-prefix {
  height: 52px;
  background: var(--neutral-100);
  border: 1.5px solid var(--neutral-300);
  border-right: none;
  border-radius: var(--radius-sm) 0 0 var(--radius-sm);
  padding: 0 12px;
  display: flex;
  align-items: center;
  font-size: 0.9375rem;
  font-weight: 600;
  color: var(--neutral-700);
  white-space: nowrap;
  flex-shrink: 0;
}
/* Card */
.card {
  background: var(--surface-card);
  border: 1px solid var(--neutral-200);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
}
/* Error banner */
.error-banner {
  background: #FEE2E2;
  border: 1px solid #FECACA;
  border-radius: var(--radius-md);
  padding: 12px 16px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.875rem;
  color: var(--color-error);
}
/* Primary button */
.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  height: 56px;
  padding: 0 24px;
  background: var(--green-600);
  color: #fff;
  border: none;
  border-radius: var(--radius-md);
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.15s, transform 0.1s, box-shadow 0.15s;
  box-shadow: 0 2px 8px rgba(22,163,74,0.25);
}
.btn-primary:hover {
  background: var(--green-700);
  box-shadow: 0 4px 16px rgba(22,163,74,0.3);
}
.btn-primary:active { transform: scale(0.97); }
.btn-primary:disabled {
  background: var(--neutral-200);
  color: var(--neutral-500);
  box-shadow: none;
  cursor: not-allowed;
  pointer-events: none;
}
.btn-primary:focus-visible { box-shadow: var(--shadow-glow); outline: none; }

/* Spinner */
@keyframes spinSlow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.animate-spin-slow { animation: spinSlow 1.5s linear infinite; }

/* Fade in */
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
.animate-fade-in { animation: fadeIn 0.25s ease-out both; }
</style>