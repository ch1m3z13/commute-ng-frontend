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
              <input
                id="password"
                v-model="form.password"
                class="input"
                placeholder="Min 8 characters"
                type="password"
                required
                aria-required="true"
                minlength="8"
                :autocomplete="isSignUp ? 'new-password' : 'current-password'"
              >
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

          <!-- Divider -->
          <div
            role="separator"
            aria-label="Or continue with"
            class="divider"
          >
            Or continue with
          </div>

          <!-- Social Sign-In -->
          <div class="space-y-3">
            <button
              type="button"
              class="btn-social"
              aria-label="Continue with Google"
              @click="handleSocialSignIn('google')"
            >
              <!-- Google logo -->
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Continue with Google
            </button>
          </div>

          <!-- Toggle sign up / sign in -->
          <div class="text-center pt-1">
            <button
              type="button"
              class="text-primary text-sm font-semibold hover:underline"
              @click="isSignUp = !isSignUp"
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
import { api, ApiClientError } from '../lib/api';

const router = useRouter();
const loading = ref(false);
const errorMessage = ref('');
const isSignUp = ref(false);

const form = reactive({
  email: '',
  password: '',
});

const handleSignIn = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    await authService.signIn(form.email.trim(), form.password);

    const recoveryUrl = sessionStorage.getItem('sessionRecoveryUrl');
    if (recoveryUrl) {
      sessionStorage.removeItem('sessionRecoveryUrl');
      router.replace(recoveryUrl);
      return;
    }

    try {
      const profileResponse = await api.getMyProfile();
      const profile = profileResponse.user;
      const hasIdentity = Boolean(
        profile.displayName && String(profile.displayName).trim() &&
        profile.nin && String(profile.nin).trim()
      );
      if (!hasIdentity) {
        router.replace('/setup-identity');
      } else if (!profile.isVerified) {
        router.replace('/verification');
      } else {
        router.replace('/home');
      }
    } catch {
      router.replace('/setup-identity');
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

const handleSignUp = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    await authService.signUp(form.email.trim(), form.password);
    sessionStorage.removeItem('sessionRecoveryUrl');
    router.replace('/setup-identity');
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

const handleSocialSignIn = (_provider: 'google') => {
  errorMessage.value = '';
  authService.signInWithGoogle();
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}

/* Semantic divider (view-specific) */
.divider {
  display: flex;
  align-items: center;
  gap: 16px;
  color: var(--neutral-400);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--neutral-200);
}
</style>
