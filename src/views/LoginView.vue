<template>
  <ion-page>
    <ion-content class="ion-padding">
      <div class="absolute inset-0 z-0 overflow-hidden">
        <div class="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-primary/5 blur-[120px]"></div>
        <div class="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] rounded-full bg-green-100/10 blur-[100px]"></div>
      </div>

      <main class="relative z-10 w-full max-w-md mx-auto px-6 py-20 flex flex-col items-center justify-between min-h-full">

        <!-- Brand mark -->
        <div class="flex flex-col items-center gap-4 animate-fade-in-up">
          <div class="w-20 h-20 bg-primary flex items-center justify-center rounded-2xl shadow-xl" style="box-shadow: 0 8px 32px rgba(22,163,74,0.25);">
            <span class="material-symbols-rounded text-white" style="font-size: 40px;">commute</span>
          </div>
          <h1 class="text-4xl font-headline font-extrabold tracking-tighter text-primary">
            CommuteNG
          </h1>
        </div>

        <div class="w-full space-y-6 animate-fade-in-up" style="animation-delay: 80ms;">

          <!-- Heading -->
          <div v-if="isSignUp" class="text-left space-y-1">
            <h2 class="text-2xl font-headline font-bold text-neutral-900">Create Account</h2>
            <p class="text-neutral-600 text-sm">Sign up to start commuting with professionals in your city.</p>
          </div>
          <div v-else class="text-left space-y-1">
            <h2 class="text-2xl font-headline font-bold text-neutral-900">Welcome Back</h2>
            <p class="text-neutral-600 text-sm">Sign in to your account.</p>
          </div>

          <!-- Error -->
          <div v-if="errorMessage" id="login-error" role="alert" class="bg-red-50 border border-red-200 text-red-700 text-sm font-medium px-4 py-3 rounded-xl flex items-center gap-2">
            <span class="material-symbols-rounded text-sm" style="font-size:18px;">error</span>
            {{ errorMessage }}
          </div>

          <!-- Form -->
          <form @submit.prevent="isSignUp ? handleSignUp() : handleSignIn()" class="space-y-5">
            <div v-if="isSignUp" class="space-y-1.5">
              <label for="displayName" class="field-label">Full Name <span aria-hidden="true">*</span></label>
              <input
                id="displayName"
                v-model="form.displayName"
                class="input"
                placeholder="e.g. Chinedu Okafor"
                type="text"
                required
                aria-required="true"
                minlength="2"
                autocomplete="name"
              />
            </div>

            <div class="space-y-1.5">
              <label for="email" class="field-label">Email Address <span aria-hidden="true">*</span></label>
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
              />
            </div>

            <div class="space-y-1.5">
              <label for="password" class="field-label">Password <span aria-hidden="true">*</span></label>
              <input
                id="password"
                v-model="form.password"
                class="input"
                placeholder="Min 8 characters"
                type="password"
                required
                aria-required="true"
                minlength="8"
                autocomplete="current-password"
              />
            </div>

            <button
              type="submit"
              :disabled="loading"
              class="btn-primary w-full"
              style="height:52px; font-size:1rem;"
            >
              <span v-if="loading" class="material-symbols-rounded animate-spin-slow" style="font-size:20px;">progress_activity</span>
              <span>{{ loading ? 'Please wait...' : (isSignUp ? 'Create Account' : 'Sign In') }}</span>
            </button>
          </form>

          <!-- Divider -->
          <div role="separator" aria-label="Or continue with" class="divider">Or continue with</div>

          <!-- Social Sign-In -->
          <div class="space-y-3">
            <button
              type="button"
              @click="handleSocialSignIn('google')"
              class="btn-social"
              aria-label="Continue with Google"
            >
              <!-- Google logo -->
              <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>

            <button
              type="button"
              @click="handleSocialSignIn('linkedin')"
              class="btn-social"
              aria-label="Continue with LinkedIn"
            >
              <!-- LinkedIn logo -->
              <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" fill="#0A66C2"/>
              </svg>
              Continue with LinkedIn
            </button>

            <button
              type="button"
              @click="handleSocialSignIn('tiktok')"
              class="btn-social"
              aria-label="Continue with TikTok"
            >
              <!-- TikTok logo -->
              <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.76a4.85 4.85 0 01-1.01-.07z" fill="#000000"/>
              </svg>
              Continue with TikTok
            </button>
          </div>

          <!-- Toggle sign up / sign in -->
          <div class="text-center pt-1">
            <button
              type="button"
              @click="isSignUp = !isSignUp"
              class="text-primary text-sm font-semibold hover:underline"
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
  displayName: '',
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
      const profile = await api.getMyProfile() as unknown as Record<string, unknown>;
      const hasIdentity = Boolean(
        profile.displayName && String(profile.displayName).trim() &&
        profile.mobileNumber && String(profile.mobileNumber).trim() &&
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
    await authService.signUp(form.email.trim(), form.password, form.displayName.trim());
    sessionStorage.removeItem('sessionRecoveryUrl');
    router.replace('/setup-identity');
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      if (err.statusCode === 422) {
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

const handleSocialSignIn = (provider: 'google' | 'linkedin' | 'tiktok') => {
  errorMessage.value = '';
  if (provider === 'google') {
    authService.signInWithGoogle();
  } else if (provider === 'linkedin') {
    authService.signInWithLinkedIn();
  } else {
    authService.signInWithTikTok();
  }
};
</script>

<style scoped>
ion-content {
  --background: transparent;
}

/* Design system token helpers for this component */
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

/* Primary button */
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

.btn-primary:focus-visible {
  box-shadow: var(--shadow-glow);
}

/* Social button */
.btn-social {
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
  height: 52px;
  width: 100%;
  padding: 0 20px;
  background: #fff;
  border: 1.5px solid var(--neutral-300);
  border-radius: var(--radius-md);
  font-family: var(--font-body);
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--neutral-900);
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.btn-social:hover {
  background: var(--neutral-50);
  border-color: var(--neutral-400);
}

.btn-social:focus-visible {
  box-shadow: var(--shadow-glow);
  outline: none;
}

/* Semantic divider */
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

/* Fade-in-up animation */
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}

.animate-fade-in-up {
  animation: fadeInUp 0.3s ease-out both;
}
</style>
