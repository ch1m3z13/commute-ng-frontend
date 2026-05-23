<template>
  <ion-page>
    <header class="bg-white/80 backdrop-blur-md fixed top-0 w-full z-50 flex justify-between items-center px-6 h-16 shadow-sm shadow-black/5">
      <div class="flex items-center gap-4">
        <button @click="router.back()" class="flex items-center justify-center p-2 rounded-xl hover:bg-stone-100/50 transition-colors active:scale-95 duration-200">
          <span class="material-symbols-outlined text-primary">arrow_back</span>
        </button>
        <h1 class="text-xl font-extrabold tracking-tighter text-primary font-headline">CommuteNG</h1>
      </div>
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 rounded-full overflow-hidden bg-stone-200">
          <div class="w-full h-full flex items-center justify-center bg-primary text-white text-xs">
            U
          </div>
        </div>
      </div>
    </header>

    <ion-content class="ion-padding">
      <main class="pt-20 pb-12 px-6 max-w-2xl mx-auto">
        <div class="mb-12">
          <span class="text-primary font-label text-[11px] font-bold tracking-[0.1em] uppercase block mb-4">Step 02 of 04</span>
          <h2 class="text-4xl font-headline font-extrabold text-on-surface tracking-tight leading-tight max-w-2xl">
            Set up your <br/>Professional Identity.
          </h2>
          <p class="mt-4 text-on-surface-variant max-w-md font-body leading-relaxed">
            We use the National Identity Number (NIN) to ensure a secure community of vetted professionals.
          </p>
        </div>

        <form @submit.prevent="handleNext" class="space-y-10">
          <div v-if="errorMessage" class="bg-error-container text-on-error-container text-xs font-medium px-4 py-3 rounded-lg">
            {{ errorMessage }}
          </div>
          <div class="space-y-8">
            <div class="group">
              <label class="block text-on-surface-variant font-label text-sm font-medium mb-2 tracking-wide">Legal Full Name</label>
              <input
                v-model="form.fullName"
                class="w-full bg-transparent border-0 border-b-2 border-surface-dim py-3 px-0 text-lg transition-all focus:ring-0 focus:border-primary placeholder:text-surface-dim text-on-surface font-medium"
                placeholder="e.g. Chinedu Okafor"
                type="text"
                required
                minlength="2"
              />
            </div>

            <div class="group relative">
              <label class="block text-on-surface-variant font-label text-sm font-medium mb-2 tracking-wide">Work Email Address</label>
              <div class="flex items-center gap-3">
                <input
                  :value="userEmail"
                  class="w-full bg-stone-100/50 border-0 border-b-2 border-outline-variant py-3 px-3 text-lg text-on-surface-variant font-medium rounded-t-lg cursor-not-allowed"
                  disabled
                  type="email"
                />
                <span class="material-symbols-outlined text-primary" style="font-variation-settings: 'FILL' 1;">verified</span>
              </div>
              <p class="mt-2 text-[11px] text-on-surface-variant font-medium opacity-60">Email from your account</p>
            </div>

            <div class="group">
              <label class="block text-on-surface-variant font-label text-sm font-medium mb-2 tracking-wide">Mobile Number</label>
              <div class="flex">
                <span class="inline-flex items-center px-0 border-b-2 border-surface-dim text-on-surface font-medium text-lg pr-4">+234</span>
                <input
                  v-model="form.mobile"
                  class="w-full bg-transparent border-0 border-b-2 border-surface-dim py-3 px-0 text-lg transition-all focus:ring-0 focus:border-primary placeholder:text-surface-dim text-on-surface font-medium"
                  placeholder="803 000 0000"
                  type="tel"
                  required
                />
              </div>
            </div>

            <div class="p-8 rounded-xl bg-surface-container-low border border-outline-variant/10">
              <div class="flex items-start gap-4 mb-6">
                <div class="bg-primary/5 p-2 rounded-lg">
                  <span class="material-symbols-outlined text-primary">fingerprint</span>
                </div>
                <div>
                  <label class="block text-on-surface font-headline text-lg font-bold tracking-tight">National Identity Number</label>
                  <p class="text-on-surface-variant text-sm mt-1">Your 11-digit NIN for secure verification.</p>
                </div>
              </div>
              <input
                v-model="form.nin"
                class="w-full bg-white border-0 border-b-2 border-surface-dim py-4 px-4 text-2xl tracking-[0.5em] transition-all focus:ring-0 focus:border-primary placeholder:tracking-normal placeholder:text-surface-dim text-on-surface font-bold rounded-t-xl shadow-sm"
                maxlength="11"
                placeholder="•••• •••• •••"
                type="password"
                required
              />
              <div class="mt-4 flex items-center gap-2 text-[12px] text-on-surface-variant">
                <span class="material-symbols-outlined text-sm">lock</span>
                <span class="font-medium">Encrypted &amp; processed via NIMC secure gateway</span>
              </div>
            </div>
          </div>

          <div class="pt-6">
            <button
              type="submit"
              class="w-full md:w-auto px-10 py-5 bg-gradient-to-br from-primary to-primary-container text-white rounded-xl font-headline font-bold text-lg shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
            >
              Next: Verify Employment
              <span class="material-symbols-outlined">arrow_forward</span>
            </button>
          </div>
        </form>
      </main>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent } from '@ionic/vue';
import { useRouter } from 'vue-router';
import { ref, onMounted } from 'vue';
import { api, ApiClientError } from '../lib/api';
import { authService } from '../services/authService';

const router = useRouter();
const userEmail = ref('');

const form = ref({
  fullName: '',
  mobile: '',
  nin: ''
});
const loading = ref(false);
const errorMessage = ref('');

onMounted(async () => {
  const user = authService.getCurrentUser();
  if (user?.email) {
    userEmail.value = user.email;
  }
  // Try to fetch existing profile to pre-fill
  try {
    const profile = await api.get<{ email: string; displayName: string; mobileNumber?: string; nin?: string }>('/api/users/me');
    if (profile) {
      userEmail.value = profile.email || userEmail.value;
      form.value.fullName = profile.displayName || '';
      form.value.mobile = profile.mobileNumber || '';
      form.value.nin = profile.nin || '';
    }
  } catch {
    // No profile yet, that's fine
  }
});

const handleNext = async () => {
  loading.value = true;
  errorMessage.value = '';
  try {
    await api.post('/api/users', {
      displayName: form.value.fullName.trim(),
      mobileNumber: form.value.mobile.trim(),
      nin: form.value.nin.trim(),
      email: userEmail.value,
    });

    router.push('/verification');
  } catch (err: unknown) {
    if (err instanceof ApiClientError) {
      errorMessage.value = err.statusCode >= 500
        ? 'Service is temporarily unavailable. Please try again.'
        : (err.message || 'Failed to save profile. Please try again.');
    } else {
      errorMessage.value = err instanceof Error
        ? err.message
        : 'Failed to save profile. Please try again.';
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
