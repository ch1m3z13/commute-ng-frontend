<template>
  <ion-page>
    <ion-content class="ion-padding">
      <div class="absolute inset-0 z-0 overflow-hidden">
        <div class="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-primary/5 blur-[120px]" />
        <div class="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] rounded-full bg-primary-container/10 blur-[100px]" />
      </div>

      <main class="relative z-10 w-full max-w-md mx-auto px-6 py-20 flex flex-col items-center justify-between min-h-full">
        <!-- Brand mark -->
        <div class="flex flex-col items-center gap-4 animate-fade-in-up">
          <div
            class="w-20 h-20 bg-primary flex items-center justify-center rounded-2xl shadow-xl"
            style="box-shadow: 0 8px 32px rgba(22,163,74,0.25);"
          >
            <span
              class="material-symbols-rounded text-white"
              style="font-size: 40px;"
            >commute</span>
          </div>
          <h1 class="text-4xl font-headline font-extrabold tracking-tighter text-primary">
            CommuteNG
          </h1>
        </div>

        <div
          class="w-full space-y-6 animate-fade-in-up"
          style="animation-delay: 80ms;"
        >
          <!-- Heading -->
          <div
            v-if="isSignUp"
            class="text-left space-y-1"
          >
            <h2 class="text-2xl font-headline font-bold text-neutral-900">
              Create Account
            </h2>
            <p class="text-neutral-600 text-sm">
              Sign up to start commuting with professionals in your city.
            </p>
          </div>
          <div
            v-else
            class="text-left space-y-1"
          >
            <h2 class="text-2xl font-headline font-bold text-neutral-900">
              Welcome Back
            </h2>
            <p class="text-neutral-600 text-sm">
              Sign in to your account.
            </p>
          </div>

          <!-- Error -->
          <div
            v-if="errorMessage"
            id="login-error"
            role="alert"
            class="bg-error-soft-strong border border-error-strong text-error-strong text-sm font-medium px-4 py-3 rounded-xl flex items-center gap-2"
          >
            <span
              class="material-symbols-rounded text-sm"
              style="font-size:18px;"
            >error</span>
            {{ errorMessage }}
          </div>

          <!-- Form -->
          <form
            class="space-y-5"
            @submit.prevent="isSignUp ? handleSignUp() : handleSignIn()"
          >
            <div class="space-y-1.5">
              <label
                for="email"
                class="field-label"
              >Email Address <span aria-hidden="true">*</span></label>
              <input
                id="email"
                v-model="form.email"
                class="input"
                placeholder="you@company.com"
                type="email"
                required
                aria-required="true"
                :aria-describedby="errorMessage ? 'login-error' : undefined"
                :aria-invalid="errorMessage ? 'true' : undefined"
                autocomplete="email"
              >
            </div>

            <div class="space-y-1.5">
              <label
                for="password"
                class="field-label"
              >Password <span aria-hidden="true">*</span></label>
              <div class="relative">
                <input
                  id="password"
                  v-model="form.password"
                  class="input w-full"
                  placeholder="Min 8 characters"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  aria-required="true"
                  minlength="8"
                  :aria-invalid="errorMessage ? 'true' : undefined"
                  :autocomplete="isSignUp ? 'new-password' : 'current-password'"
                  style="padding-right:44px;"
                >
                <button
                  type="button"
                  class="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center text-neutral-400 hover:text-neutral-600"
                  style="padding:4px;"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
                  :aria-pressed="showPassword"
                  @click="showPassword = !showPassword"
                >
                  <span
                    class="material-symbols-rounded"
                    style="font-size:22px;"
                  >{{ showPassword ? 'visibility_off' : 'visibility' }}</span>
                </button>
              </div>
            </div>

            <div
              v-if="isSignUp"
              class="space-y-1.5"
            >
              <label
                for="confirmPassword"
                class="field-label"
              >Confirm Password <span aria-hidden="true">*</span></label>
              <div class="relative">
                <input
                  id="confirmPassword"
                  v-model="form.confirmPassword"
                  class="input w-full"
                  placeholder="Re-enter password"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  required
                  aria-required="true"
                  minlength="8"
                  autocomplete="new-password"
                  style="padding-right:44px;"
                >
                <button
                  type="button"
                  class="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center text-neutral-400 hover:text-neutral-600"
                  style="padding:4px;"
                  :aria-label="showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'"
                  :aria-pressed="showConfirmPassword"
                  @click="showConfirmPassword = !showConfirmPassword"
                >
                  <span
                    class="material-symbols-rounded"
                    style="font-size:22px;"
                  >{{ showConfirmPassword ? 'visibility_off' : 'visibility' }}</span>
                </button>
              </div>
            </div>

            <div
              v-if="!isSignUp"
              class="text-right"
            >
              <router-link
                to="/reset-password"
                class="text-primary text-xs font-semibold hover:underline"
              >
                Forgot password?
              </router-link>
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
              <span>{{ loading ? 'Please wait...' : (isSignUp ? 'Create Account' : 'Sign In') }}</span>
            </button>
          </form>

          <!-- Toggle sign up / sign in -->
          <div class="text-center pt-1">
            <button
              type="button"
              class="text-primary text-sm font-semibold hover:underline"
              @click="toggleMode"
            >
              {{ isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up" }}
            </button>
          </div>
        </div>

        <!-- Footer disclaimer -->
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
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { authService } from '../services/authService';
import { sessionCache } from '../services/sessionCache';
import { api, ApiClientError } from '../lib/api';

const router = useRouter();
const loading = ref(false);
const errorMessage = ref('');
const isSignUp = ref(false);
const showPassword = ref(false);
const showConfirmPassword = ref(false);

const form = reactive({
  email: '',
  password: '',
  confirmPassword: '',
});

const handleSignIn = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    await authService.signIn(form.email.trim(), form.password);

    // Recovery URL is user-scoped so it can't carry one user's destination into
    // another user's session.
    const uid = authService.getCurrentUid();
    const recoveryUrl = sessionCache.get('sessionRecoveryUrl', uid);
    if (recoveryUrl) {
      sessionCache.remove('sessionRecoveryUrl', uid);
      router.replace(recoveryUrl);
      return;
    }

    try {
      const profileResponse = await api.getMyProfile();
      const profile = profileResponse.user;

      const vstatus = await api.getVerificationStatus();
      if (!vstatus.emailVerified) {
        router.replace('/verify-email');
        return;
      }

      const hasIdentity = Boolean(
        profile.displayName && String(profile.displayName).trim()
      );
      if (!hasIdentity) {
        router.replace('/setup-identity');
      } else if (!profile.isVerified) {
        router.replace('/verification');
      } else {
        router.replace('/home');
      }
    } catch {
      router.replace('/verify-email');
    }
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      if (err.statusCode === 401) {
        errorMessage.value = 'Invalid email or password.';
      } else if (err.statusCode === 422) {
        errorMessage.value = 'This email is already registered.';
      } else if (err.statusCode >= 500) {
        errorMessage.value = 'Service is temporarily unavailable. Please try again later.';
      } else {
        errorMessage.value = err.message || 'Sign-in failed. Please try again.';
      }
    } else {
      errorMessage.value = 'Network error. Please check your connection.';
    }
    loading.value = false;
  }
};

const toggleMode = () => {
  isSignUp.value = !isSignUp.value;
  form.confirmPassword = '';
  showConfirmPassword.value = false;
  errorMessage.value = '';
};

const handleSignUp = async () => {
  errorMessage.value = '';
  const email = form.email.trim();
  const password = form.password;
  // Mirror the backend registerSchema rules so users see a clear reason
  // instead of the server's generic "Invalid input".
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const passwordOk =
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password);
  if (!emailOk || !passwordOk) {
    errorMessage.value = !emailOk
      ? 'Please enter a valid email address.'
      : 'Password must be at least 8 characters and include an uppercase letter, a lowercase letter, and a number.';
    return;
  }
  if (form.confirmPassword !== password) {
    errorMessage.value = 'Passwords do not match.';
    return;
  }

  loading.value = true;
  try {
    await authService.signUp(email, password);
    sessionCache.remove('sessionRecoveryUrl', authService.getCurrentUid());
    // Email must be confirmed via OTP before onboarding can continue.
    router.replace('/verify-email');
  } catch (err: unknown) {
          if (err instanceof ApiClientError) {
      if (err.statusCode === 409) {
        errorMessage.value = 'This email is already registered.';
      } else if (err.statusCode >= 500) {
        errorMessage.value = 'Service is temporarily unavailable. Please try again later.';
      } else {
        errorMessage.value = err.message || 'Registration failed. Please try again.';
      }
    } else {
      errorMessage.value = 'Network error. Please check your connection.';
    }
    loading.value = false;
  }
};

</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
