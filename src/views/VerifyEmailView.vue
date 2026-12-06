<template>
  <ion-page>
    <ion-content class="ion-padding">
      <div class="absolute inset-0 z-0 overflow-hidden">
        <div class="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-primary/5 blur-[120px]" />
        <div class="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] rounded-full bg-primary-container/10 blur-[100px]" />
      </div>

      <main class="relative z-10 w-full max-w-md mx-auto px-6 py-20 flex flex-col items-center justify-between min-h-full">
        <div class="flex flex-col items-center gap-4 animate-fade-in-up">
          <div
            class="w-20 h-20 bg-primary flex items-center justify-center rounded-2xl shadow-xl"
            style="box-shadow: 0 8px 32px rgba(22,163,74,0.25);"
          >
            <span class="material-symbols-rounded text-white" style="font-size: 40px;">mark_email_read</span>
          </div>
          <h1 class="text-4xl font-headline font-extrabold tracking-tighter text-primary">Confirm your email</h1>
        </div>

        <div class="w-full space-y-6 animate-fade-in-up" style="animation-delay: 80ms;">
          <div class="text-left space-y-1">
            <h2 class="text-2xl font-headline font-bold text-neutral-900">Enter the code we emailed you</h2>
            <p class="text-neutral-600 text-sm">
              We sent a 6-digit code to {{ email || 'your email' }}. Enter it below to activate your account.
            </p>
          </div>

          <div
            v-if="errorMessage"
            id="verify-email-error"
            role="alert"
            class="bg-error-soft-strong border border-error-strong text-error-strong text-sm font-medium px-4 py-3 rounded-xl flex items-center gap-2"
          >
            <span class="material-symbols-rounded text-sm" style="font-size:18px;">error</span>
            {{ errorMessage }}
          </div>

          <div
            v-if="infoMessage"
            role="status"
            class="bg-surface-container-high border border-outline-variant/10 text-on-surface-variant text-sm font-medium px-4 py-3 rounded-xl flex items-center gap-2"
          >
            <span class="material-symbols-rounded text-sm" style="font-size:18px;">info</span>
            {{ infoMessage }}
          </div>

          <form class="space-y-5" @submit.prevent="handleVerify()">
            <div class="space-y-1.5">
              <label for="otp" class="field-label">Verification code <span aria-hidden="true">*</span></label>
              <input
                id="otp"
                v-model="code"
                class="input"
                placeholder="6-digit code"
                type="text"
                inputmode="numeric"
                maxlength="6"
                required
                aria-required="true"
                autocomplete="one-time-code"
                :aria-describedby="errorMessage ? 'verify-email-error' : undefined"
                :aria-invalid="errorMessage ? 'true' : undefined"
              >
            </div>

            <button
              type="submit"
              :disabled="verifying || loading"
              class="btn-primary w-full"
              style="height:52px; font-size:1rem;"
            >
              <span
                v-if="verifying"
                class="material-symbols-rounded animate-spin-slow"
                style="font-size:20px;"
              >progress_activity</span>
              <span>{{ verifying ? 'Verifying...' : 'Verify Email' }}</span>
            </button>
          </form>

          <!-- Dev-only hint so local testing doesn't need a real inbox -->
          <div
            v-if="debugOtp"
            class="text-center text-xs text-on-surface-variant bg-surface-container-low border border-outline-variant/10 rounded-xl px-4 py-3"
          >
            Dev code (auto-filled): <span class="font-mono font-bold tracking-widest text-primary">{{ debugOtp }}</span>
          </div>

          <div class="text-center pt-1">
            <button
              type="button"
              :disabled="resending || cooldown > 0"
              class="text-primary text-sm font-semibold hover:underline disabled:opacity-50"
              @click="handleResend()"
            >
              {{
                cooldown > 0
                  ? `Resend code in ${cooldown}s`
                  : (resending ? 'Resending...' : "Didn't get it? Resend code")
              }}
            </button>
          </div>
        </div>

        <div class="pt-6">
          <p class="eyebrow text-neutral-400">Verified Corporate Access Only</p>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { api, ApiClientError } from '../lib/api';

// How many seconds the user has to wait before resending an OTP.
const RESEND_COOLDOWN_S = 60;

const router = useRouter();
const loading = ref(false);
const verifying = ref(false);
const resending = ref(false);
const code = ref('');
const email = ref('');
const errorMessage = ref('');
const infoMessage = ref('');
const debugOtp = ref('');
const cooldown = ref(0);

let timer: number | undefined;

function startResendCooldown(): void {
  cooldown.value = RESEND_COOLDOWN_S;
  window.clearInterval(timer);
  timer = window.setInterval(() => {
    cooldown.value -= 1;
    if (cooldown.value <= 0) {
      window.clearInterval(timer);
      timer = undefined;
      cooldown.value = 0;
    }
  }, 1000);
}

async function sendOtp(): Promise<void> {
  loading.value = true;
  errorMessage.value = '';
  try {
    const res = await api.sendOtp();
    infoMessage.value = `A 6-digit code was sent to ${email.value || 'your email'}.`;
    debugOtp.value = res._debug_otp || '';
    startResendCooldown();
  } catch (err: unknown) {
    if (err instanceof ApiClientError && err.statusCode >= 500) {
      errorMessage.value = 'Failed to send the verification code. Please retry shortly.';
    } else {
      errorMessage.value = err instanceof ApiClientError ? err.message : 'Something went wrong. Please retry.';
    }
  } finally {
    loading.value = false;
  }
}

async function handleVerify(): Promise<void> {
  const trimmed = code.value.trim();
  if (!/^\d{6}$/.test(trimmed)) {
    errorMessage.value = 'Enter the 6-digit code from your email.';
    return;
  }
  verifying.value = true;
  errorMessage.value = '';
  try {
    await api.verifyOtp(trimmed);
    router.replace('/setup-identity');
  } catch (err: unknown) {
    errorMessage.value = err instanceof ApiClientError ? err.message : 'Verification failed. Please retry.';
    verifying.value = false;
  }
}

async function handleResend(): Promise<void> {
  if (cooldown.value > 0 || resending.value) return;
  resending.value = true;
  errorMessage.value = '';
  try {
    const res = await api.resendOtp();
    infoMessage.value = 'A new code was sent.';
    debugOtp.value = res._debug_otp || '';
    startResendCooldown();
  } catch (err: unknown) {
    errorMessage.value = err instanceof ApiClientError ? err.message : 'Failed to resend the code.';
  } finally {
    resending.value = false;
  }
}

onMounted(async () => {
  try {
    const profile = await api.getMyProfile();
    email.value = profile.user.email || '';
  } catch {
    // Non-fatal — email label is optional.
  }
  await sendOtp();
});

onUnmounted(() => {
  window.clearInterval(timer);
});
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
