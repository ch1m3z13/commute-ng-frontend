<template>
  <ion-page>
    <ion-content class="ion-padding">
      <div class="absolute inset-0 z-0 overflow-hidden">
        <div class="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-primary/5 blur-[120px]"></div>
        <div class="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] rounded-full bg-primary-container/10 blur-[100px]"></div>
      </div>

      <main class="relative z-10 w-full max-w-md mx-auto px-6 py-20 flex flex-col items-center justify-between min-h-full text-center">
        <div class="flex flex-col items-center space-y-4">
          <div class="w-20 h-20 bg-primary flex items-center justify-center rounded-xl shadow-2xl shadow-primary/20">
            <span class="material-symbols-outlined text-on-primary text-5xl">commute</span>
          </div>
          <h1 class="text-4xl font-extrabold tracking-tighter text-primary font-headline">
            CommuteNG
          </h1>
        </div>

        <div class="w-full space-y-6">
          <div v-if="isSignUp" class="text-left space-y-1">
            <h2 class="text-2xl font-bold text-on-surface font-headline">Create Account</h2>
            <p class="text-on-surface-variant text-sm">Sign up to start commuting with professionals in your city.</p>
          </div>
          <div v-else class="text-left space-y-1">
            <h2 class="text-2xl font-bold text-on-surface font-headline">Welcome Back</h2>
            <p class="text-on-surface-variant text-sm">Sign in to your account.</p>
          </div>

          <div v-if="errorMessage" class="bg-error-container text-on-error-container text-xs font-medium px-4 py-3 rounded-lg">
            {{ errorMessage }}
          </div>

          <form @submit.prevent="isSignUp ? handleSignUp() : handleSignIn()" class="space-y-4">
            <div v-if="isSignUp" class="group">
              <label class="block text-on-surface-variant font-label text-sm font-medium mb-2 tracking-wide">Full Name</label>
              <input
                v-model="form.displayName"
                class="w-full bg-white border border-outline-variant rounded-xl py-3 px-4 text-on-surface font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-surface-dim"
                placeholder="e.g. Chinedu Okafor"
                type="text"
                required
                minlength="2"
              />
            </div>

            <div class="group">
              <label class="block text-on-surface-variant font-label text-sm font-medium mb-2 tracking-wide">Email Address</label>
              <input
                v-model="form.email"
                class="w-full bg-white border border-outline-variant rounded-xl py-3 px-4 text-on-surface font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-surface-dim"
                placeholder="you@company.com"
                type="email"
                required
              />
            </div>

            <div class="group">
              <label class="block text-on-surface-variant font-label text-sm font-medium mb-2 tracking-wide">Password</label>
              <input
                v-model="form.password"
                class="w-full bg-white border border-outline-variant rounded-xl py-3 px-4 text-on-surface font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-surface-dim"
                placeholder="Min 8 characters"
                type="password"
                required
                minlength="8"
              />
            </div>

            <button
              type="submit"
              :disabled="loading"
              class="w-full py-4 bg-gradient-to-br from-primary to-primary-container text-white rounded-xl font-headline font-bold text-lg shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              <span v-if="loading" class="material-symbols-outlined text-xl animate-spin">progress_activity</span>
              <span>{{ loading ? 'Please wait...' : (isSignUp ? 'Create Account' : 'Sign In') }}</span>
            </button>
          </form>

          <div class="text-center pt-2">
            <button @click="isSignUp = !isSignUp" class="text-primary text-sm font-medium hover:underline">
              {{ isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up" }}
            </button>
          </div>
        </div>

        <div class="pt-4">
          <p class="text-[11px] text-on-surface-variant font-medium tracking-wide uppercase opacity-60">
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
import { ApiClientError } from '../lib/api';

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

    // Check if user is recovering from session expiry
    const recoveryUrl = sessionStorage.getItem('sessionRecoveryUrl');
    if (recoveryUrl) {
      sessionStorage.removeItem('sessionRecoveryUrl');
      router.replace(recoveryUrl);
    } else {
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

    // Clear any recovery URL for new sign-ups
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
</script>

<style scoped>
ion-content {
  --background: transparent;
}
</style>
