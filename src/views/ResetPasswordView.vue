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
            <span
              class="material-symbols-rounded text-white"
              style="font-size: 40px;"
            >lock_reset</span>
          </div>
          <h1 class="text-4xl font-headline font-extrabold tracking-tighter text-primary">
            Reset Password
          </h1>
        </div>

        <div
          class="w-full space-y-6 animate-fade-in-up"
          style="animation-delay: 80ms;"
        >
          <!-- Step 1: Enter email -->
          <div
            v-if="step === 'request'"
            class="text-left space-y-1"
          >
            <h2 class="text-2xl font-headline font-bold text-neutral-900">
              Forgot Password?
            </h2>
            <p class="text-neutral-600 text-sm">
              Enter your email and we'll send you a reset link.
            </p>
          </div>

          <!-- Step 2: Enter new password -->
          <div
            v-if="step === 'reset'"
            class="text-left space-y-1"
          >
            <h2 class="text-2xl font-headline font-bold text-neutral-900">
              New Password
            </h2>
            <p class="text-neutral-600 text-sm">
              Choose a strong password for your account.
            </p>
          </div>

          <!-- Success -->
          <div
            v-if="step === 'success'"
            class="text-center space-y-4"
          >
            <div class="w-16 h-16 bg-success-soft rounded-full flex items-center justify-center mx-auto">
              <span
                class="material-symbols-rounded text-primary"
                style="font-size: 36px;"
              >check_circle</span>
            </div>
            <h2 class="text-2xl font-headline font-bold text-neutral-900">
              Password Reset!
            </h2>
            <p class="text-neutral-600 text-sm">
              Your password has been updated. You can now sign in.
            </p>
            <button
              class="btn-primary w-full"
              style="height:52px; font-size:1rem;"
              @click="router.replace('/login')"
            >
              Sign In
            </button>
          </div>

          <!-- Error -->
          <div
            v-if="errorMessage"
            role="alert"
            class="bg-error-soft-strong border border-error-strong text-error-strong text-sm font-medium px-4 py-3 rounded-xl flex items-center gap-2"
          >
            <span
              class="material-symbols-rounded text-sm"
              style="font-size:18px;"
            >error</span>
            {{ errorMessage }}
          </div>

          <!-- Success message (step request) -->
          <div
            v-if="successMessage"
            role="status"
            class="bg-success-soft border border-green-200 text-success-strong text-sm font-medium px-4 py-3 rounded-xl flex items-center gap-2"
          >
            <span
              class="material-symbols-rounded text-sm"
              style="font-size:18px;"
            >check_circle</span>
            {{ successMessage }}
          </div>

          <!-- Request form -->
          <form
            v-if="step === 'request'"
            class="space-y-5"
            @submit.prevent="handleRequestReset"
          >
            <div class="space-y-1.5">
              <label
                for="reset-email"
                class="field-label"
              >Email Address <span aria-hidden="true">*</span></label>
              <input
                id="reset-email"
                v-model="form.email"
                class="input"
                placeholder="you@company.com"
                type="email"
                required
                aria-required="true"
                autocomplete="email"
              >
            </div>

            <button
              type="submit"
              :disabled="loading"
              class="btn-primary w-full"
              style="height:52px; font-size:1rem;"
            >
              <span
                v-if="loading"
                class="material-symbols-rounded animate-spin-slow"
                style="font-size:20px;"
              >progress_activity</span>
              <span>{{ loading ? 'Sending...' : 'Send Reset Link' }}</span>
            </button>
          </form>

          <!-- Reset form -->
          <form
            v-if="step === 'reset'"
            class="space-y-5"
            @submit.prevent="handleResetPassword"
          >
            <div class="space-y-1.5">
              <label
                for="new-password"
                class="field-label"
              >New Password <span aria-hidden="true">*</span></label>
              <input
                id="new-password"
                v-model="form.newPassword"
                class="input"
                placeholder="Min 8 characters, uppercase, lowercase, number"
                type="password"
                required
                aria-required="true"
                minlength="8"
                autocomplete="new-password"
              >
            </div>

            <div class="space-y-1.5">
              <label
                for="confirm-password"
                class="field-label"
              >Confirm Password <span aria-hidden="true">*</span></label>
              <input
                id="confirm-password"
                v-model="form.confirmPassword"
                class="input"
                placeholder="Re-enter your new password"
                type="password"
                required
                aria-required="true"
                minlength="8"
                autocomplete="new-password"
              >
            </div>

            <button
              type="submit"
              :disabled="loading"
              class="btn-primary w-full"
              style="height:52px; font-size:1rem;"
            >
              <span
                v-if="loading"
                class="material-symbols-rounded animate-spin-slow"
                style="font-size:20px;"
              >progress_activity</span>
              <span>{{ loading ? 'Resetting...' : 'Reset Password' }}</span>
            </button>
          </form>

          <!-- Back to login -->
          <div
            v-if="step !== 'success'"
            class="text-center pt-1"
          >
            <button
              type="button"
              class="text-primary text-sm font-semibold hover:underline"
              @click="router.replace('/login')"
            >
              Back to Sign In
            </button>
          </div>
        </div>

        <div class="pt-6">
          <p class="eyebrow text-neutral-400">
            Verified Corporate Access Only
          </p>
        </div>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { ref, reactive, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { api, ApiClientError } from '../lib/api';

const router = useRouter();
const route = useRoute();
const loading = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const step = ref<'request' | 'reset' | 'success'>('request');

const form = reactive({
  email: '',
  newPassword: '',
  confirmPassword: '',
});

onMounted(() => {
  const uid = route.query.uid as string;
  const token = route.query.token as string;
  if (uid && token) {
    step.value = 'reset';
  }
});

const handleRequestReset = async () => {
  loading.value = true;
  errorMessage.value = '';
  successMessage.value = '';
  try {
    await api.requestPasswordReset(form.email.trim());
    successMessage.value = 'If an account exists with that email, a reset link has been sent.';
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      errorMessage.value = err.message || 'Failed to send reset link. Please try again.';
    } else {
      errorMessage.value = 'Network error. Please check your connection.';
    }
  } finally {
    loading.value = false;
  }
};

const handleResetPassword = async () => {
  errorMessage.value = '';

  if (form.newPassword !== form.confirmPassword) {
    errorMessage.value = 'Passwords do not match.';
    return;
  }

  if (form.newPassword.length < 8) {
    errorMessage.value = 'Password must be at least 8 characters.';
    return;
  }

  if (!/[A-Z]/.test(form.newPassword) || !/[a-z]/.test(form.newPassword) || !/[0-9]/.test(form.newPassword)) {
    errorMessage.value = 'Password must contain uppercase, lowercase, and a number.';
    return;
  }

  loading.value = true;
  try {
    const uid = route.query.uid as string;
    const token = route.query.token as string;
    await api.resetPassword(token, uid, form.newPassword);
    step.value = 'success';
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      errorMessage.value = err.message || 'Failed to reset password. The link may have expired.';
    } else {
      errorMessage.value = 'Network error. Please check your connection.';
    }
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}

.field-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--neutral-700);
  letter-spacing: 0.01em;
  display: block;
  margin-bottom: 6px;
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
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
  width: 100%;
}

.input::placeholder {
  color: var(--neutral-400);
}

.input:hover {
  border-color: var(--neutral-400);
}

.input:focus {
  background: #fff;
  border-color: var(--green-600);
  box-shadow: var(--shadow-glow);
  outline: none;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 0.9375rem;
  background: var(--green-600);
  color: #fff;
  border: none;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: background 0.15s ease, transform 0.1s ease, box-shadow 0.15s ease;
  box-shadow: 0 2px 8px rgba(22,163,74,0.25);
  padding: 0 24px;
}

.btn-primary:hover {
  background: var(--green-700);
  box-shadow: 0 4px 16px rgba(22,163,74,0.3);
}

.btn-primary:active {
  transform: scale(0.97);
  background: var(--green-800);
}

.btn-primary:disabled {
  background: var(--neutral-200);
  color: var(--neutral-500);
  box-shadow: none;
  cursor: not-allowed;
  pointer-events: none;
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}

.animate-fade-in-up {
  animation: fadeInUp 0.3s ease-out both;
}
</style>
